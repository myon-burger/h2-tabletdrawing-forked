import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { auth } from "./firebase";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";

// Tldraw 번역 경고 억제
const originalWarn = console.warn;
console.warn = (...args) => {
  const message = args[0];
  if (
    typeof message === "string" &&
    message.includes("missing messages for keys")
  ) {
    return; // 번역 경고 무시
  }
  originalWarn.apply(console, args);
};

const root = ReactDOM.createRoot(document.getElementById("root"));

// 익명 로그인 로직
// 앱이 시작될 때 인증 상태를 확인하고, 로그인된 사용자가 없으면 익명으로 로그인합니다.
onAuthStateChanged(auth, (user) => {
  if (user) {
    // 사용자가 로그인된 상태이므로, 앱을 렌더링합니다.
    console.log("로그인된 사용자의 UID:", user.uid);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } else {
    // 로그아웃 상태이므로, 익명으로 로그인 시도
    console.log("로그인된 사용자가 없습니다. 익명 로그인 시도...");
    signInAnonymously(auth)
      .then(() => {
        // 익명 로그인 성공. onAuthStateChanged 리스너가 다시 호출됩니다.
        console.log("익명 로그인 성공!");
      })
      .catch((error) => {
        console.error("익명 로그인 실패:", error);
      });
  }
});

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
