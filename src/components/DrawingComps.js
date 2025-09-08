// 드로잉 관련 주요 함수 및 컴포넌트 모음
// - handleExport: 그림을 PNG로 내보내거나 Firebase Storage에 업로드
// - ExportCanvasButton: 제출/초기화 버튼 UI
// - BoundsDisplay: 캡처 영역(정사각형) 표시 UI
// ...기존 코드 삭제...

// 분리된 컴포넌트 및 함수 import
export { ExportCanvasButton } from "./ExportCanvasButton";
export { BoundsDisplay } from "./BoundsDisplay";
export { handleExport } from "../utils/drawingUtils";
