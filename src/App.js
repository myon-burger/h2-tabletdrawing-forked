// 1. React 및 외부 라이브러리
import React, { useState, useRef, useEffect, useCallback } from "react";
import useQueueInfo from "./hooks/useQueueInfo";

// 2. 프로젝트 내부 페이지 컴포넌트
import MainPage from "./pages/MainPage";
import DrawingPage from "./pages/DrawingPage";
// import ProcessingPage from "./pages/ProcessingPage";
import CompletePage from "./pages/CompletePage";

// 3. 상수 정의
import { TIMER_SECONDS } from "./data/constants";

/**
 * App 컴포넌트
 * - 페이지 전환, 타이머, 제출 버튼 상태 관리
 */
const App = () => {
  // 페이지 및 UI 상태 관리
  const [currentPage, setCurrentPage] = useState("main");
  const [showGuide, setShowGuide] = useState(false);
  const [brushSize, setBrushSize] = useState(3);
  const [remainingTime, setRemainingTime] = useState(TIMER_SECONDS);
  const [submitImageUrl, setSubmitImageUrl] = useState(null); // 추가: 제출 이미지 상태

  // 제출 버튼 및 모달 상태
  // const [isSubmitDisabled, setIsSubmitDisabled] = useState(false); // 제출 비활성화 관련 주석 처리
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const { queueCount, queueTime } = useQueueInfo();

  // 타이머 관리
  const timeoutRef = useRef(null);
  const resetTimeout = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setRemainingTime(TIMER_SECONDS);
    timeoutRef.current = setTimeout(() => {
      setCurrentPage("main");
      setShowGuide(false);
    }, TIMER_SECONDS * 1000);
  }, []);

  // 타이머 및 페이지 전환 관리
  useEffect(() => {
    if (currentPage === "main") return;
    resetTimeout();
    let intervalId = setInterval(() => {
      setRemainingTime((prev) => {
        const newTime = prev > 0 ? prev - 1 : 0;
        // console.log(`남은 시간: ${newTime}초`);
        return newTime;
      });
    }, 1000);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      clearInterval(intervalId);
    };
  }, [currentPage, resetTimeout]);

  // 사용자 입력 시 타이머 리셋
  useEffect(() => {
    if (currentPage === "main") return;
    const handleUserInput = () => resetTimeout();
    window.addEventListener("mousemove", handleUserInput);
    window.addEventListener("mousedown", handleUserInput);
    window.addEventListener("keydown", handleUserInput);
    window.addEventListener("touchstart", handleUserInput);
    return () => {
      window.removeEventListener("mousemove", handleUserInput);
      window.removeEventListener("mousedown", handleUserInput);
      window.removeEventListener("keydown", handleUserInput);
      window.removeEventListener("touchstart", handleUserInput);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [currentPage, resetTimeout]);

  // 제출 버튼 동작 처리
  // imageDataUrl만 저장, 페이지 이동은 DrawingPage에서 처리
  const handleSubmit = useCallback(
    (error, imageDataUrl) => {
      if (resetTimeout) resetTimeout();
      if (!error && imageDataUrl) {
        setSubmitImageUrl(imageDataUrl);
        // setCurrentPage("complete"); // 페이지 이동은 DrawingPage에서
      }
      // error가 있으면 경고는 DrawingPage에서 처리
    },
    [resetTimeout]
  );

  return (
    <div style={{ userSelect: "none" }}>
      {currentPage === "main" && (
        <MainPage
          setCurrentPage={setCurrentPage}
          showGuide={showGuide}
          setShowGuide={setShowGuide}
          queueCount={queueCount}
          queueTime={queueTime}
        />
      )}
      {currentPage === "drawing" && (
        <DrawingPage
          setCurrentPage={setCurrentPage}
          showGuide={showGuide}
          setShowGuide={setShowGuide}
          brushSize={brushSize}
          setBrushSize={setBrushSize}
          resetTimeout={resetTimeout}
          showSubmitModal={showSubmitModal}
          setShowSubmitModal={setShowSubmitModal}
          handleSubmit={handleSubmit}
          queueCount={queueCount}
          queueTime={queueTime}
        />
      )}
      {/* processing 페이지 분기 제거: 모달로 대체됨 */}
      {currentPage === "complete" && (
        <CompletePage
          setCurrentPage={setCurrentPage}
          resetTimeout={resetTimeout}
          imageUrl={submitImageUrl}
        />
      )}
    </div>
  );
};

export default App;
