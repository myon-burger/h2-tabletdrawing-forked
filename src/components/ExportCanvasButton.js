import React, { useState } from "react";
import { useEditor } from "@tldraw/tldraw";
import styles from "../styles/DrawingPage.module.css";
import { handleExport } from "../utils/drawingUtils";
// import { SQUARE_SIZE } from "../constants";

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
  setProcessingOpen,
  setWarningMessage,
  isSubmitDisabled = false,
  setImageUrl,
}) {
  const editor = useEditor();
  const [isPending, setIsPending] = useState(false);

  const handleClick = async () => {
    setIsPending(true);
    await handleExport(
      editor,
      (msg, dataUrl) => {
        if (typeof msg === "string") {
          if (setWarningMessage) setWarningMessage(msg);
          setIsPending(false);
          return;
        }
        if (onSubmit) onSubmit(msg, dataUrl); // 인자 그대로 전달!
      },
      setProcessingOpen,
      setImageUrl
    );
    setIsPending(false);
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
