// 서버 주소와 포트 변수로 관리
// const SERVER_HOST = "192.168.0.65";
const SERVER_HOST = "192.168.0.179";
const SERVER_PORT = 8888;
const SERVER_API_PATH = "/api/send-filename";
const SERVER_URL = `http://${SERVER_HOST}:${SERVER_PORT}${SERVER_API_PATH}`;

// HTTP POST로 서버에 파일명 전송
async function sendFileNameToServer(fileName) {
  try {
    const response = await fetch(SERVER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName }),
    });
    const result = await response.json();
    console.log("서버 응답:", result);
    return result;
  } catch (err) {
    console.error("서버 통신 오류:", err);
    throw err;
  }
}

export { sendFileNameToServer };
