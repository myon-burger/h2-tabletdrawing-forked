import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
// import { serverTimestamp } from "firebase/firestore";
import { storage } from "../firebase";
import { sendFileNameToServer } from "../server/Client";
import { SQUARE_SIZE, isTest } from "../data/constants";
import { Box } from "tldraw";

/**
 * 그림을 PNG로 내보내거나 Firebase Storage에 업로드하는 함수
 * @param {object} editor - tldraw 에디터 인스턴스
 * @param {function} handleSubmitResult - 제출 후 실행 결과 처리 (errMsg or dataUrl)
 * @param {function} setProcessingOpen - 프로세싱 모달 상태 변경 함수
 */
export async function handleSubmit(
  editor,
  handleSubmitResult,
  setProcessingOpen,
  setSubmitImageUrl,
  setIslandNo
) {
  //   const DRAWINGS_PATH = "drawings";
  const fileName = `drawing_${Date.now()}.png`;

  // 1. 캡처 대상 shape 추출
  const shapeIds = editor.getCurrentPageShapeIds();
  if (shapeIds.size === 0)
    return handleError(handleSubmitResult, "그림을 그려주세요!!");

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
  if (!hasDrawing)
    return handleError(handleSubmitResult, "영역 안에 그려주세요!!");

  // 4. DataURL 변환
  const dataUrl = await blobToDataUrl(blob);
  // setImageUrl prop이 있으면 실행 (세 번째 인자 이후로 받을 수 있도록 확장)
  if (typeof setSubmitImageUrl === "function") setSubmitImageUrl(dataUrl);

  if (setProcessingOpen) setProcessingOpen(true);

  const allShapes = Array.from(shapeIds).map((id) => editor.getShape(id));
  const shapesData = getFilteredShapesData(allShapes, box);
  // console.log(shapesData);

  if (isTest) {
    // ✅ 테스트 모드 (로컬 다운로드 + 서버 알림)
    await handleTestMode(blob, fileName, shapesData);
  } else {
    // ✅ 실제 모드 (Firebase 업로드)
    await handleProductionMode(blob, fileName, shapesData, setIslandNo);
  }

  if (handleSubmitResult) handleSubmitResult();
}

/**
 * draw 타입의 shape만 필터링하여 필요한 데이터만 추출
 * @param {Array} allShapes - editor에서 추출한 모든 shape 객체 배열
 * @param {Object} box - 기준 좌표 정보
 * @returns {Array} 변환된 shape 데이터 배열
 */
function getFilteredShapesData(allShapes, box) {
  return allShapes
    .filter((shape) => shape.type === "draw")
    .map((shape) => {
      const newX = shape.x - box.x;
      const newY = SQUARE_SIZE - (shape.y - box.y);
      return {
        id: shape.id,
        type: shape.type,
        color: shape.props.color,
        // 캔버스상의 위치와 크기
        x: newX,
        y: newY,
        // width: shape.props.w,
        // height: shape.props.h,
        // 메타 데이터 (createdAt)
        shapeCreatedAt: shape.meta?.createdAt ?? null,
        // 로컬 좌표
        points: shape.props.segments.flatMap((s) =>
          Array.isArray(s.points)
            ? s.points.map((pt) => {
                let x, y;
                x = pt.x;
                y = pt.y;
                return { x, y: y === 0 ? y : -y };
              })
            : []
        ),
      };
    });
}

/** 에러 처리 & 콜백 호출 */
function handleError(handleSubmitResult, message) {
  if (handleSubmitResult) handleSubmitResult(message);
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
async function notify2Server(drawingData, setIslandNo) {
  try {
    const serverResponse = await sendFileNameToServer(drawingData);
    // 예시: { islandNo: 0 } 형태의 응답을 받는다고 가정
    if (serverResponse && typeof serverResponse.islandNo !== "undefined") {
      console.log("서버 응답 islandNo:", serverResponse.islandNo);
    } else {
      console.log("서버 응답:", serverResponse);
    }
    if (
      typeof setIslandNo === "function" &&
      serverResponse &&
      Object.prototype.hasOwnProperty.call(serverResponse, "islandNo")
    ) {
      setIslandNo(serverResponse.islandNo);
      console.log("서버에서 받은 islandNo:", serverResponse.islandNo);
    }
    return serverResponse;
  } catch (err) {
    console.error("서버 통신 오류:", err);
    // 필요시 에러를 다시 throw할 수 있음
  }
}

/** 테스트 모드 처리 */
async function handleTestMode(blob, fileName, shapesData) {
  // PNG 다운로드 (브라우저에서 폴더 경로는 무시됨, 파일명만 사용됨)
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName; // 폴더 경로 제거, 파일명만 사용
  link.click();
  URL.revokeObjectURL(link.href);

  // shapesData를 JSON 파일로 저장
  saveShapesDataAsJson(shapesData, fileName);

  await new Promise((resolve) => setTimeout(resolve, 2000));

  // if (handleSubmitResult) handleSubmitResult(null, dataUrl);
}

/** 실제 모드 처리 (Firebase 업로드) */
async function handleProductionMode(blob, fileName, shapesData, setIslandNo) {
  const storageRef = ref(storage, `drawings/${fileName}`);

  try {
    // 1. Storage에 이미지 업로드
    await uploadBytes(storageRef, blob);
    const url = await getDownloadURL(storageRef);

    // 2. 서버에 전송할 데이터 객체
    const drawingData = {
      fileData: {
        imageUrl: url,
        fileName: fileName,
        createdAt: Date.now(),
      },
      shapeData: shapesData || {},
    };

    // // 3. Firestore 문서 데이터의 대략적인 크기 확인
    // const drawingDataSizeInBytes = JSON.stringify(drawingData).length;
    // console.log(
    //   `Firestore 문서 데이터의 대략적인 크기: ${drawingDataSizeInBytes} bytes`
    // );

    // // 4. Firestore에 문서 업로드
    // const drawingDocRef = doc(db, "drawings", fileName);
    // await setDoc(drawingDocRef, drawingData);

    // 5. 서버에 알림
    await notify2Server(drawingData, setIslandNo);

    saveShapesDataAsJson(drawingData, fileName);

    // if (handleSubmitResult) handleSubmitResult(null, dataUrl);
  } catch (err) {
    console.error(err);
    alert(`업로드 중 오류가 발생했습니다: ${err.message}`);
  }
}

/**
 * shapesData를 JSON 파일로 저장하는 함수
 * @param {Array|Object} data - 저장할 데이터
 * @param {string} fileName - 기준 파일명 (확장자만 .json으로 변경)
 */
function saveShapesDataAsJson(data, fileName) {
  if (!data) return;
  const jsonBlob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const jsonLink = document.createElement("a");
  const jsonFileName = fileName.replace(/\.png$/i, ".json");
  jsonLink.href = URL.createObjectURL(jsonBlob);
  jsonLink.download = jsonFileName;
  jsonLink.click();
  URL.revokeObjectURL(jsonLink.href);
}
