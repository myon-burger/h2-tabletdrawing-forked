import React, { useState } from "react";
import { useEditor, track } from "@tldraw/tldraw";
import styles from "../styles/DrawingPage.module.css";
// import { SQUARE_SIZE } from "../data/constants";
import { validateDrawing } from "../utils/drawingUtils";

/**
 * 캔버스 제출/초기화 버튼 컴포넌트
 * - 새로 그리기: 현재 페이지의 모든 도형 삭제
 * - 제출하기: handleExport 실행
 * - 제출 불가 시 onDisabledClick 실행
 * @param {function} handleSubmitWithProcessing - 제출 후 실행 콜백
 * @param {boolean} isSubmitDisabled - 제출 비활성화 여부
 * @param {function} onDisabledClick - 제출 불가 시 실행 콜백
 */
export function CanvasActionButton({
  setWarningMessage,
  isSubmitDisabled = false,
  setCategoryOpen,
  setDrawingData,
  setNoticeOpen,
  setNoticeType,
  setNoticeConfirm,
}) {
  const editor = useEditor();
  const [isPending, setIsPending] = useState(false);

  // 제출 결과(에러 또는 성공) 체크 함수
  const handleSubmitError = (msg) => {
    // msg가 문자열이면 에러 또는 경고 메시지로 간주
    if (typeof msg === "string") {
      // 경고 메시지 상태 업데이트
      if (setWarningMessage) setWarningMessage(msg);
      // 제출 대기 상태 해제
      setIsPending(false);
      return;
    }
  };

  const handleClick = async () => {
    setIsPending(true);
    let tempObject = await validateDrawing(editor, handleSubmitError);

    if (!tempObject) {
      setIsPending(false);
      return;
    }

    if (setDrawingData) setDrawingData(tempObject);
    if (setCategoryOpen) setCategoryOpen(true);

    setIsPending(false);
  };

  return (
    <div className={styles.buttonGroup}>
      <button
        className={styles.newDrawButton}
        onClick={() => {
          setNoticeType("deleteConfirm");
          setNoticeOpen(true);
          setNoticeConfirm(() => (editorInstance) => {
            editorInstance.deleteShapes(
              Array.from(editorInstance.getCurrentPageShapeIds())
            );
          });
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
 * 캡처 영역(정사각형) 표시 컴포넌트
 * - 드로잉 캔버스에서 실제 캡처될 영역을 시각적으로 표시
 */
export const BoundsDisplay = track(() => {
  const editor = useEditor();
  const cameraOptions = editor.getCameraOptions();

  if (!cameraOptions.constraints) return null;

  const {
    constraints: {
      bounds: { x, y, w, h },
    },
  } = cameraOptions;

  return (
    <>
      <div
        className={styles.boundsDisplay}
        style={{
          position: "absolute", // 부모의 중앙을 기준으로 요소를 이동
          top: y,
          left: x,
          // transform: "translate(50%, 50%)",
          width: w,
          height: h,
        }}
      />
    </>
  );
});
