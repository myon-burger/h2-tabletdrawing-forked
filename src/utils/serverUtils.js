import { ref, uploadBytes } from "firebase/storage";
import { storage } from "../firebase";
import { getIslandId, generateImage } from "../server/Client";

/**
 * 서버 통신 플로우 (프로덕션 모드 전용)
 * @param {Blob} blob
 * @param {string} fileName
 * @param {Array} shapesData
 * @param {Function} setIslandNo
 * @param {string} category
 */
export async function sendDataToServer(
  blob,
  fileName,
  shapesData,
  setIslandNo,
  category
) {
  try {
    const storageRef = ref(storage, `drawings/${fileName}`);
    await uploadBytes(storageRef, blob);

    const idResult = await getIslandId();
    const island_id = idResult?.island_id;
    if (!island_id) throw new Error("island_id를 받아오지 못했습니다.");

    if (typeof setIslandNo === "function") setIslandNo(island_id);

    const sketchJson = {
      drawingData: {
        island_id,
        category,
        shapeData: shapesData || [],
      },
    };

    await generateImage(sketchJson);
  } catch (error) {
    throw error;
  }
}
