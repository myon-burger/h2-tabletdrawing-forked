import { Box } from "tldraw";
import { sendDataToServer } from "./serverUtils";

const isTest = process.env.REACT_APP_IS_TEST === "false" ? false : true;

// ============================================================================
// 1. 초기 검증 및 데이터 추출 (통합)
// ============================================================================

/**
 * [실행순서 3-2] editor에서 shape 추출 및 유효성 검사 + 데이터 변환
 * @param {Object} editor - tldraw editor 인스턴스
 * @param {number} squareSize - 캔버스 크기 (정사각형이므로 width = height)
 * @returns {Promise<{blob, shapesData, imageDataUrl, canvasWidth, canvasHeight}>}
 */
export async function validateAndPrepareDrawing(editor, squareSize) {
  // 3-2-1: Shape 존재 확인
  const shapeIds = editor.getCurrentPageShapeIds();
  if (shapeIds.size === 0) {
    throw new Error("캔버스에 그림을 그려주세요");
  }

  // 3-2-2: 경계 박스 가져오기
  const cameraOptions = editor.getCameraOptions();
  const box = cameraOptions?.constraints?.bounds || { x: 0, y: 0 };

  // [디버그] bounds 시각화 (테스트 모드에서만)
  if (isTest) {
    // visualizeBounds(editor, box, squareSize);
    // 디버그 shape 제외하고 실제 shape만 선택
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  // 3-2-3: 이미지 생성 (디버그 shape 제외)
  const actualShapeIds = Array.from(shapeIds).filter(
    (id) => !id.startsWith("debug-bounds")
  );

  const MARGIN = 32;
  const adjustedBox = { x: box.x + MARGIN, y: box.y + MARGIN };
  const adjustedSize = squareSize - MARGIN * 2;

  const { blob } = await editor.toImage(actualShapeIds, {
    format: "png",
    background: false,
    bounds: new Box(adjustedBox.x, adjustedBox.y, adjustedSize, adjustedSize),
    pixelRatio: 1,
  });

  // 3-2-4: 실제 그림 존재 확인
  const hasDrawing = await checkHasDrawing(blob);
  if (!hasDrawing) {
    throw new Error("네모 칸 안에 그림을 그려주세요");
  }

  // 3-2-5: Shape 데이터 변환 (미리 처리)
  const allShapes = actualShapeIds.map((id) => editor.getShape(id));
  const shapesData = convertShapesToServerFormat(allShapes, box, squareSize);

  // 3-2-6: 미리보기용 DataURL 생성
  const imageDataUrl = await convertBlobToDataUrl(blob);

  // 3-2-7: 캔버스 크기 정보 추가 (정사각형이므로 width = height = squareSize)
  return {
    blob,
    shapesData,
    imageDataUrl,
    canvasWidth: squareSize,
    canvasHeight: squareSize,
  };
}

/**
 * [실행순서 3-2-1] Blob에 실제 그림이 있는지 검사 (알파 채널 확인)
 */
async function checkHasDrawing(blob) {
  const img = new Image();
  img.src = URL.createObjectURL(blob);

  await new Promise((resolve) => (img.onload = resolve));

  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);

  URL.revokeObjectURL(img.src);

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return data.some((_, i) => i % 4 === 3 && data[i] > 0);
}

// ============================================================================
// 2. 데이터 처리 함수들
// ============================================================================

/**
 * Blob을 DataURL로 변환 (미리보기용)
 */
function convertBlobToDataUrl(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

/**
 * 두 점 사이의 거리 계산
 */
function getDistance(p1, p2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * 두 점 사이를 보간하여 중간 점들 생성
 * @param {Object} p1 - 시작점 {x, y}
 * @param {Object} p2 - 끝점 {x, y}
 * @param {number} maxDistance - 점들 사이의 최대 간격
 * @returns {Array} 보간된 점들의 배열
 */
function interpolatePoints(p1, p2, maxDistance = 2) {
  const distance = getDistance(p1, p2);

  if (distance <= maxDistance) {
    return [p2];
  }

  const steps = Math.ceil(distance / maxDistance);
  const interpolated = [];

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    interpolated.push({
      x: +(p1.x + (p2.x - p1.x) * t).toFixed(2),
      y: +(p1.y + (p2.y - p1.y) * t).toFixed(2),
    });
  }

  return interpolated;
}

/**
 * 박스 영역 안의 shape만 필터링하여 서버 요구 구조로 변환
 * 최대 16,000개 점까지만 저장 (나머지는 에러 반환)
 */
function convertShapesToServerFormat(allShapes, box, squareSize) {
  const MAX_POINTS = 16000;
  const boxMinX = box.x;
  const boxMinY = box.y;
  const boxMaxX = box.x + squareSize;
  const boxMaxY = box.y + squareSize;

  // 1. box에 걸친 shape만 points 배열에 넣는다
  const allPoints = [];
  for (const shape of allShapes) {
    if (!shape.props.segments || !Array.isArray(shape.props.segments)) continue;

    // shape가 box에 걸쳤는지 판단
    let isShapeInBox = false;
    for (const segment of shape.props.segments) {
      if (!Array.isArray(segment.points)) continue;
      for (const pt of segment.points) {
        const absX = shape.x + pt.x;
        const absY = shape.y + pt.y;
        if (
          absX >= boxMinX &&
          absX <= boxMaxX &&
          absY >= boxMinY &&
          absY <= boxMaxY
        ) {
          isShapeInBox = true;
          break;
        }
      }
      if (isShapeInBox) break;
    }

    // box에 걸친 shape만 points 추가
    if (isShapeInBox) {
      for (const segment of shape.props.segments) {
        if (!Array.isArray(segment.points)) continue;
        for (const pt of segment.points) {
          allPoints.push({
            x: +(shape.x + pt.x).toFixed(3),
            y: +(squareSize - (shape.y + pt.y)).toFixed(3),
          });
        }
      }
    }
  }

  // 2. 보간한다
  const interpolatedPoints = [];
  let prevPoint = null;
  for (const point of allPoints) {
    if (prevPoint) {
      const newPoints = interpolatePoints(prevPoint, point, 3);
      for (const p of newPoints) {
        interpolatedPoints.push(p);
      }
    } else {
      interpolatedPoints.push(point);
    }
    prevPoint = point;
  }

  // 3. box 안의 점만 남긴다
  const filteredPoints = interpolatedPoints.filter((pt) => {
    const absX = pt.x;
    const absY = squareSize - pt.y;
    return (
      absX >= boxMinX && absX <= boxMaxX && absY >= boxMinY && absY <= boxMaxY
    );
  });

  // 4. 개수를 확인한다
  if (filteredPoints.length > MAX_POINTS) {
    throw new Error("선이 너무 많아요! 더 적게 그려주세요😣");
  }

  // 변환 결과 생성
  const floatArray = [];
  for (const p of filteredPoints) {
    floatArray.push(p.x);
    floatArray.push(p.y);
  }

  return { points: JSON.stringify(floatArray) };
}

// ============================================================================
// 3. 메인 제출 함수 (간소화)
// ============================================================================

/**
 * [실행순서 4-3] 그림 제출 처리 (서버 전송 및 페이지 전환)
 * @param {Object} preparedData - {blob, shapesData, imageDataUrl, canvasWidth, canvasHeight}
 * @param {string} category - 선택된 카테고리
 * @param {Function} setSubmitImageUrl - 미리보기 이미지 URL 설정
 * @param {Function} setIslandNo - 섬 번호 설정
 * @param {Function} setCurrentPage - 페이지 전환 함수
 * @param {Function} setGeneratedImageUrl - 생성된 이미지 URL 설정 (추가)
 */
export async function processDrawingSubmission(
  { blob, shapesData, imageDataUrl, canvasWidth, canvasHeight },
  category,
  setSubmitImageUrl,
  setIslandNo,
  setCurrentPage,
  setGeneratedImageUrl // 추가
) {
  try {
    // [4-3-1] 처리 중 UI 표시 및 미리보기 설정
    setSubmitImageUrl(imageDataUrl);

    // [4-3-2] 파일명 생성
    const fileName = `drawing.png`;

    if (isTest) {
      // [4-3-3-테스트] 테스트 모드: 로컬 다운로드
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(link.href);

      setIslandNo(Math.floor(Math.random() * 365));
      await new Promise((resolve) => setTimeout(resolve, 2000));
      // 테스트용 더미 URL
      setGeneratedImageUrl(process.env.PUBLIC_URL + "/img/test.png");
    } else {
      // [4-3-3-프로덕션] 프로덕션 모드: 서버 통신
      const generatedUrl = await sendDataToServer(
        blob,
        fileName,
        shapesData,
        setIslandNo,
        category,
        canvasWidth,
        canvasHeight
      );

      // 서버에서 받은 생성된 이미지 URL 설정
      if (generatedUrl) {
        setGeneratedImageUrl(generatedUrl);
      }
    }

    // [4-3-4] 완료 페이지로 전환
    setCurrentPage("complete");
  } catch (err) {
    throw err;
  }
}

/**
 * [디버그용] bounds 영역을 시각적으로 표시
 * @param {Object} editor - tldraw editor 인스턴스
 * @param {Object} box - bounds 박스 {x, y}
 * @param {number} squareSize - 캔버스 크기
 */
export function visualizeBounds(editor, box, squareSize) {
  console.log("=== visualizeBounds called ===");
  console.log("isTest:", isTest);

  // 기존 디버그 shape 제거
  const existingDebugShapes = Array.from(editor.getCurrentPageShapeIds())
    .map((id) => editor.getShape(id))
    .filter((shape) => shape && shape.id.startsWith("debug-bounds"));

  console.log("Existing debug shapes:", existingDebugShapes.length);
  existingDebugShapes.forEach((shape) => editor.deleteShape(shape.id));

  // bounds 박스를 나타내는 사각형 shape 생성
  const shapeId = `shape:debug-bounds-rect-${Date.now()}`;

  try {
    editor.createShape({
      id: shapeId,
      type: "geo",
      x: box.x,
      y: box.y,
      props: {
        geo: "rectangle",
        w: squareSize,
        h: squareSize,
        dash: "dashed",
        size: "l",
        color: "red",
        fill: "none",
      },
    });
    console.log("Debug shape created successfully");
  } catch (error) {
    console.error("Failed to create debug shape:", error);
  }

  console.log("Bounds Box:", {
    x: box.x,
    y: box.y,
    width: squareSize,
    height: squareSize,
    maxX: box.x + squareSize,
    maxY: box.y + squareSize,
  });

  // 현재 모든 shape 확인
  const allShapes = Array.from(editor.getCurrentPageShapeIds());
  console.log("All shapes:", allShapes);
}
