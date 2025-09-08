import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { storage, db } from "../firebase";
import { sendFileNameToServer } from "../server/Client";
import { SQUARE_SIZE, isTest } from "../data/constants";
import { Box } from "tldraw";

/**
 * 그림을 PNG로 내보내거나 Firebase Storage에 업로드하는 함수
 * @param {object} editor - tldraw 에디터 인스턴스
 * @param {function} onSubmit - 제출 후 실행 콜백 (errMsg, dataUrl)
 * @param {function} setProcessingOpen - 프로세싱 모달 상태 변경 함수
 */
export async function handleExport(editor, onSubmit, setProcessingOpen) {
  //   const DRAWINGS_PATH = "drawings";
  const fileName = `drawing_${Date.now()}.png`;

  // 1. 캡처 대상 shape 추출
  const shapeIds = editor.getCurrentPageShapeIds();
  if (shapeIds.size === 0) return handleError(onSubmit, "그림을 그려주세요!!");

  const cameraOptions = editor.getCameraOptions();
  const box = cameraOptions?.constraints?.bounds || { x: 0, y: 0 };

  // 2. PNG Blob 생성
  const { blob } = await editor.toImage([...shapeIds], {
    format: "png",
    background: false,
    bounds: new Box(box.x + 32, box.y + 32, SQUARE_SIZE - 64, SQUARE_SIZE - 64),
    pixelRatio: 1,
  });

  // 3. 실제 그림이 있는지 검사
  const hasDrawing = await checkHasDrawing(blob);
  if (!hasDrawing) return handleError(onSubmit, "영역 안에 그려주세요!!");

  // 4. DataURL 변환
  const dataUrl = await blobToDataUrl(blob);

  if (setProcessingOpen) setProcessingOpen(true);

  if (isTest) {
    // ✅ 테스트 모드 (로컬 다운로드 + 서버 알림)
    await handleTestMode(blob, fileName, onSubmit, dataUrl, setProcessingOpen);
  } else {
    // ✅ 실제 모드 (Firebase 업로드)
    await handleProductionMode(blob, fileName, dataUrl, onSubmit);
  }

  if (setProcessingOpen) setProcessingOpen(false);
}

/** 에러 처리 & 콜백 호출 */
function handleError(onSubmit, message) {
  if (onSubmit) onSubmit(message);
  return;
}

/** Blob → DataURL 변환 */
function blobToDataUrl(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

/** Blob에 실제 그림이 있는지 검사 */
async function checkHasDrawing(blob) {
  const img = new Image();
  img.src = URL.createObjectURL(blob);

  await new Promise((resolve) => (img.onload = resolve));

  const canvas = document.createElement("canvas");
  canvas.width = SQUARE_SIZE;
  canvas.height = SQUARE_SIZE;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);

  URL.revokeObjectURL(img.src);

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return data.some((_, i) => i % 4 === 3 && data[i] > 0); // 알파 값 검사
}

/** 서버에 파일 이름을 전송하는 헬퍼 함수 */
async function notifyServerWithFileName(fileName) {
  try {
    const serverResponse = await sendFileNameToServer(fileName);
    console.log("서버 응답:", serverResponse);
    return serverResponse;
  } catch (err) {
    console.error("서버 통신 오류:", err);
    // 필요시 에러를 다시 throw할 수 있음
  }
}

/** 테스트 모드 처리 */
async function handleTestMode(blob, fileName, onSubmit, dataUrl) {
  // 다운로드
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `drawings/${fileName}`;
  link.click();
  URL.revokeObjectURL(link.href);

  // 서버 알림
  await notifyServerWithFileName(fileName);

  await new Promise((resolve) => setTimeout(resolve, 2000));

  if (onSubmit) onSubmit(null, dataUrl);
}

/** 실제 모드 처리 (Firebase 업로드) */
async function handleProductionMode(blob, fileName, dataUrl, onSubmit) {
  const storageRef = ref(storage, `drawings/${fileName}`);

  try {
    await uploadBytes(storageRef, blob);
    const url = await getDownloadURL(storageRef);

    const drawingDocRef = doc(db, "drawings", fileName);
    await setDoc(drawingDocRef, {
      imageUrl: url,
      fileName: fileName,
      createdAt: serverTimestamp(),
    });

    await notifyServerWithFileName(storageRef.name);

    if (onSubmit) onSubmit(null, dataUrl);
  } catch (err) {
    console.error(err);
    alert(`업로드 중 오류가 발생했습니다: ${err.message}`);
  }
}
