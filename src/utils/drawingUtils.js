import { SQUARE_SIZE, isTest } from "../data/constants";
import { Box } from "tldraw";
import { blobToDataUrl, checkHasDrawing } from "./blobUtils";
import { getFilteredShapesData } from "./shapeUtils";
import { sendDataToServer } from "./serverUtils"; // 함수명 더 범용적으로 변경

/**
 * editor에서 shape 추출 및 유효성 검사
 */
export async function validateDrawing(editor) {
  const shapeIds = editor.getCurrentPageShapeIds();
  if (shapeIds.size === 0) {
    throw new Error("그림을 그려주세요!!");
  }

  const cameraOptions = editor.getCameraOptions();
  const box = cameraOptions?.constraints?.bounds || { x: 0, y: 0 };

  const { blob } = await editor.toImage([...shapeIds], {
    format: "png",
    background: false,
    bounds: new Box(box.x + 32, box.y + 32, SQUARE_SIZE - 64, SQUARE_SIZE - 64),
    pixelRatio: 1,
  });

  const hasDrawing = await checkHasDrawing(blob);
  if (!hasDrawing) {
    throw new Error("영역 안에 그려주세요!!");
  }

  return { shapeIds, box, blob };
}

/**
 * 그림 제출 처리 (메인 진입점)
 */
export async function handleSubmit(
  { shapeIds, box, blob },
  setProcessingOpen,
  setSubmitImageUrl,
  setIslandNo,
  category,
  setCurrentPage,
  editor
) {
  try {
    // 처리 중 UI 표시
    if (setProcessingOpen) setProcessingOpen(true);

    // 이미지 미리보기용 DataURL 생성
    const dataUrl = await blobToDataUrl(blob);
    if (typeof setSubmitImageUrl === "function") setSubmitImageUrl(dataUrl);

    // 필수 파라미터 검증
    if (!category) {
      console.warn("[handleSubmit] category 설정 안됨.");
      return;
    }
    if (!editor) {
      console.warn("[handleSubmit] editor 인스턴스가 없습니다.");
      return;
    }

    // shape 데이터 추출 및 변환
    const allShapes = Array.from(shapeIds).map((id) => editor.getShape(id));
    const shapesData = getFilteredShapesData(allShapes, box);
    const fileName = `drawing.png`;

    if (isTest) {
      // 테스트 모드: 로컬 다운로드
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(link.href);

      // 랜덤 islandNo 생성 (테스트용)
      if (typeof setIslandNo === "function")
        setIslandNo(Math.floor(Math.random() * 365));
      await new Promise((resolve) => setTimeout(resolve, 2000));
    } else {
      // 프로덕션 모드: 서버 통신
      await sendDataToServer(blob, fileName, shapesData, setIslandNo, category);
    }

    // 완료 페이지로 전환
    if (setCurrentPage) setCurrentPage("complete");
  } catch (err) {
    throw err;
  }
}
