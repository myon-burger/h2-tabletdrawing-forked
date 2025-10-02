import { SERVER_URL } from "./Config";

// HTTP POST로 서버에 파일명 전송 (타임아웃 추가)
async function sendToServer(drawingData, timeout = 10000) {
  // 기본 타임아웃 10초
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(SERVER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ drawingData }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    const result = await response.json();
    console.log("서버 응답:", result);
    return result;
  } catch (err) {
    if (err.name === "AbortError") {
      console.error("서버 통신 타임아웃:", err);
      throw new Error("서버 응답이 지연되었습니다. (타임아웃)");
    }
    console.error("서버 통신 오류:", err);
    throw err;
  }
}

export { sendToServer };
