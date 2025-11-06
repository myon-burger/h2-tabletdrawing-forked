import { getServerConfig } from "./Config";

/**
 * GET /retrieve_island
 * 서버에서 island_id를 받아옵니다.
 * @param {number} timeout - 타임아웃(ms)
 * @returns {Promise<Object>} - 서버 응답(JSON)
 */
async function getIslandId(timeout = 10000) {
  const { host, port } = await getServerConfig();
  const SERVER_URL = `http://${host}:${port}/retrieve_island`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(SERVER_URL, {
      method: "GET",
      signal: controller.signal,
    });
    clearTimeout(timer);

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
    if (err.name === "AbortError") {
      const error = new Error("서버 응답이 지연되었습니다. (타임아웃)");
      error.status = "timeout";
      throw error;
    }
    console.error("서버 GET 통신 오류:", err);
    throw err;
  }
}

/**
 * POST /generate_image
 * island_id와 카테고리 등 데이터를 서버로 전송해 이미지를 생성합니다.
 * @param {Object} sketchJson - 전송할 데이터 (예: { drawingData: { island_id, category, ... } })
 * @param {number} timeout - 타임아웃(ms)
 * @returns {Promise<Object>} - 서버 응답(JSON)
 */
async function generateImage(sketchJson, timeout = 120000) {
  const { host, port } = await getServerConfig();
  const SERVER_URL = `http://${host}:${port}/generate_image`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(SERVER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sketch_json: sketchJson }),
      signal: controller.signal,
    });
    clearTimeout(timer);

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
    if (err.name === "AbortError") {
      console.error("서버 POST 통신 타임아웃:", err);
      throw new Error("서버 응답이 지연되었습니다. (타임아웃)");
    }
    console.error("서버 POST 통신 오류:", err);
    throw err;
  }
}

export { getIslandId, generateImage };
