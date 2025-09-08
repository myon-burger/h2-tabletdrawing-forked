import React from "react";
import { useEditor, track } from "@tldraw/tldraw";
import styles from "../styles/DrawingPage.module.css";
import { SQUARE_SIZE } from "../data/constants";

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
