import { getServerConfig } from "./Config";

/**
 * GET /retrieve_island
 * 서버에서 island_id를 받아옵니다.
 * @param {number} timeout - 타임아웃(ms)
 * @returns {Promise<Object>} - 서버 응답(JSON)
 */
async function getIslandId() {
  const { host, port } = await getServerConfig();
  const SERVER_URL = `http://${host}:${port}/retrieve_island`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000); // 20초 타임아웃

  try {
    const response = await fetch(SERVER_URL, {
      method: "GET",
      signal: controller.signal,
    });

    if (response.status === 400) {
      const error = new Error("요청이 잘못되었습니다. (400)");
      error.status = 400;
      throw error;
    }
    if (response.status === 500) {
      const error = new Error("서버 오류가 발생했습니다. (500)");
      error.status = 500;
      throw error;
    }

    const result = await response.json();
    console.log("GET /retrieve_island 응답:", result);
    return result;
  } catch (err) {
    console.error("서버 GET 통신 오류:", err);
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * POST /generate_image
 * island_id와 카테고리 등 데이터를 서버로 전송해 이미지를 생성합니다.
 * @param {Object} sketchJson - 전송할 데이터 (예: { drawingData: { island_id, category, ... } })
 * @param {number} timeout - 타임아웃(ms)
 * @returns {Promise<Object>} - 서버 응답(JSON)
 */
async function generateImage(sketchJson) {
  const { host, port } = await getServerConfig();
  const SERVER_URL = `http://${host}:${port}/generate_image`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 121000); // 121초 타임아웃

  try {
    const response = await fetch(SERVER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sketch_json: sketchJson }),
      signal: controller.signal,
    });

    // 400 에러 처리
    if (response.status === 400) {
      const errorJson = await response.json();
      const error = new Error(
        errorJson.message || "요청이 잘못되었습니다. (400)"
      );
      error.status = 400;
      throw error;
    }
    if (response.status === 500) {
      const errorJson = await response.json();
      const error = new Error(
        errorJson.message || "서버 오류가 발생했습니다. (500)"
      );
      error.status = 500;
      throw error;
    }

    const result = await response.json();
    console.log("POST /generate_image 응답:", result);
    return result;
  } catch (err) {
    console.error("서버 POST 통신 오류:", err);
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export { getIslandId, generateImage };
