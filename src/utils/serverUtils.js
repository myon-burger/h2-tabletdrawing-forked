import { ref, uploadBytes } from "firebase/storage";
import { storage } from "../firebase";
import { getIslandId, generateImage } from "../server/Client";

/**
 * 서버 통신 플로우 (프로덕션 모드 전용)
 * @param {Blob} blob - 이미지 Blob
 * @param {string} fileName - 파일명
 * @param {Array} shapesData - Shape 데이터 배열
 * @param {Function} setIslandNo - 섬 번호 설정 함수
 * @param {string} category - 카테고리
 * @param {number} canvasWidth - 캔버스 너비
 * @param {number} canvasHeight - 캔버스 높이
 */
export async function sendDataToServer(
  blob,
  fileName,
  shapesData,
  setIslandNo,
  category,
  canvasWidth,
  canvasHeight
) {
  try {
    // Firebase Storage에 이미지 업로드
    const storageRef = ref(storage, `drawings/${fileName}`);
    await uploadBytes(storageRef, blob);

    // 섬 ID 가져오기
    const idResult = await getIslandId();
    const island_id = idResult?.island_id;
    if (!island_id) throw new Error("island_id를 받아오지 못했습니다.");

    if (typeof setIslandNo === "function") setIslandNo(island_id);

    // 서버 전송용 JSON 구조 (캔버스 크기 포함)
    const sketchJson = {
      drawingData: {
        island_id,
        category,
        canvasWidth,
        canvasHeight,
        shapeData: shapesData || [],
      },
    };

    // 이미지 생성 요청
    await generateImage(sketchJson);
  } catch (error) {
    throw error;
  }
}
