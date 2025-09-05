// 드로잉 관련 주요 함수 및 컴포넌트 모음
// - handleExport: 그림을 PNG로 내보내거나 Firebase Storage에 업로드
// - ExportCanvasButton: 제출/초기화 버튼 UI
// - BoundsDisplay: 캡처 영역(정사각형) 표시 UI
import React, { useState } from "react";
import { useEditor, track, Box } from "@tldraw/tldraw";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  // getFirestore,
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { storage, db } from "../firebase";
import styles from "../styles/DrawingPage.module.css";

import { SQUARE_SIZE, isTest } from "../constants";

/**
 * 캔버스 제출/초기화 버튼 컴포넌트
 * - 새로 그리기: 현재 페이지의 모든 도형 삭제
 * - 제출하기: handleExport 실행
 * - 제출 불가 시 onDisabledClick 실행
 * @param {function} onSubmit - 제출 후 실행 콜백
 * @param {boolean} isSubmitDisabled - 제출 비활성화 여부
 * @param {function} onDisabledClick - 제출 불가 시 실행 콜백
 */
export function ExportCanvasButton({
  onSubmit,
  setWarningMessage,
  isSubmitDisabled = false,
  // onDisabledClick,
}) {
  const editor = useEditor();
  const [isPending, setIsPending] = useState(false);

  const handleClick = async () => {
    setIsPending(true);
    await handleExport(editor, (msg, dataUrl) => {
      if (typeof msg === "string") {
        if (setWarningMessage) setWarningMessage(msg);
        setIsPending(false);
        return;
      }
      if (onSubmit) onSubmit(msg, dataUrl); // 인자 그대로 전달!
    });
  };

  return (
    <div className={styles.buttonGroup}>
      <button
        className={styles.newDrawButton}
        onClick={() => {
          editor.deleteShapes(Array.from(editor.getCurrentPageShapeIds()));
        }}
      >
        새로 그리기
      </button>
      <button
        className={styles.submitButton}
        onClick={handleClick}
        disabled={isPending || isSubmitDisabled}
        onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.97)")}
        onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        제출하기
      </button>
    </div>
  );
}

/**
 * 그림을 PNG로 내보내거나 Firebase Storage에 업로드하는 함수
 * @param {object} editor - tldraw 에디터 인스턴스
 * @param {function} onSubmit - 제출 후 실행 콜백
 */
export async function handleExport(editor, onSubmit) {
  // 스토리지/DB 경로 상수 (함수 내부에서만 사용, 항상 동일)
  const DRAWINGS_PATH = "drawings";
  // 1. 캡처 영역 및 도형 정보 추출
  const cameraOptions = editor.getCameraOptions();
  const box = cameraOptions?.constraints?.bounds || { x: 0, y: 0 };
  const shapeIds = editor.getCurrentPageShapeIds();
  if (shapeIds.size === 0) {
    if (onSubmit) onSubmit("그림을 그려주세요!!");
    return;
  }
  // 2. 이미지로 변환 (PNG)
  const { blob } = await editor.toImage([...shapeIds], {
    format: "png",
    background: false,
    bounds: new Box(box.x + 32, box.y + 32, SQUARE_SIZE - 64, SQUARE_SIZE - 64),
    pixelRatio: 1,
  });

  // 3. 실제로 그림이 있는지 픽셀 검사 및 DataURL 변환
  const img = new Image();
  img.src = URL.createObjectURL(blob);
  await new Promise((resolve) => {
    img.onload = resolve;
  });

  const canvas = document.createElement("canvas");
  canvas.width = SQUARE_SIZE;
  canvas.height = SQUARE_SIZE;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let hasDrawing = false;
  for (let i = 3; i < imageData.length; i += 4) {
    if (imageData[i] > 0) {
      hasDrawing = true;
      break;
    }
  }
  URL.revokeObjectURL(img.src);

  if (!hasDrawing) {
    if (onSubmit) onSubmit("영역 안에 그려주세요!!");
    return;
  }

  // DataURL 변환 후 onSubmit 호출
  const reader = new FileReader();
  reader.onloadend = () => {
    if (onSubmit) onSubmit(null, reader.result);
  };
  reader.readAsDataURL(blob);

  // 2. 나머지 동작은 비동기로 처리
  setTimeout(async () => {
    if (isTest) {
      // 테스트 모드: PNG 다운로드
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "drawing.png";
      link.click();
      URL.revokeObjectURL(link.href);
    } else {
      // 실제 모드: Firebase Storage 업로드
      const storageRef = ref(
        storage,
        `${DRAWINGS_PATH}/drawing_${Date.now()}.png`
      );
      try {
        await uploadBytes(storageRef, blob);
        const url = await getDownloadURL(storageRef);
        await addDoc(collection(db, DRAWINGS_PATH), {
          imageUrl: url,
          fileName: storageRef.name,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.error(err);
        alert(`업로드 중 오류가 발생했습니다: ${err.message}`);
      }
    }
  }, 0);
}

/**
 * 캡처 영역(정사각형) 표시 컴포넌트
 * - 드로잉 캔버스에서 실제 캡처될 영역을 시각적으로 표시
 */
export const BoundsDisplay = track(() => {
  const editor = useEditor();
  const cameraOptions = editor.getCameraOptions();

  if (!cameraOptions.constraints) return null;

  const {
    constraints: {
      bounds: { x, y },
    },
  } = cameraOptions;

  return (
    <div
      className={styles.boundsDisplay}
      style={{ top: y, left: x, width: SQUARE_SIZE, height: SQUARE_SIZE }}
    />
  );
});
