// ──────────────────────────────────────────────
// 메인화면으로 돌아가는 대기시간(초)
// 위치: App.js
export const TIMER_SECONDS = 50;

// ──────────────────────────────────────────────
// 최대 대기열 개수(개)
// 위치: MainPage.js, SubmitDisalbledModal.js
export const MAX_SUBMIT_COUNT = 100;

// ──────────────────────────────────────────────
// tldraw 카메라 영역(px)
// 위치: DrawingPage.js
export const DEFAULT_CANVAS_WIDTH = 1200;
export const DEFAULT_CANVAS_HEIGHT = 600;

// ──────────────────────────────────────────────
// 캡쳐 영역(px, 1:1)
// 위치: DrawingPage.js, DrawingComps.js
export const SQUARE_SIZE = 500;

// ──────────────────────────────────────────────
// 테스트 모드 여부 (true: 다운로드, false: 업로드)
// 위치: DrawingComps.js
// 환경 변수 REACT_APP_IS_TEST 사용 (기본값 true)
export const isTest = process.env.REACT_APP_IS_TEST === "false" ? false : true;

// ──────────────────────────────────────────────
// 영상 길이(초), 예시
// 위치: useQueueInfo.js
export const WAIT_PER_ITEM = 90;

// ──────────────────────────────────────────────
// 대기열 갱신 시간(초)
// 위치: useQueueInfo.js
export const REFRESH_INTERVAL = 10000;
