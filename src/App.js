import React, { useState, useRef, useEffect, useCallback } from "react";
import MainPage from "./pages/MainPage";
import DrawingPage from "./pages/DrawingPage";
import ProcessingPage from "./pages/ProcessingPage";
import CompletePage from "./pages/CompletePage";

const TIMER_SECONDS = 30; // 타이머 시간(초) - 이 줄만 수정하면 전체 적용
const DISABLE_SECONDS = 15; // 제출 버튼 비활성화 시간(초)

const App = () => {
  const [currentPage, setCurrentPage] = useState("main");
  const [showGuide, setShowGuide] = useState(false);
  const [brushSize, setBrushSize] = useState(3);
  const [remainingTime, setRemainingTime] = useState(TIMER_SECONDS);

  // 제출 버튼 비활성화 및 안내 모달 상태 전역 관리
  const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const timeoutRef = useRef(null);
  const resetTimeout = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setRemainingTime(TIMER_SECONDS);
    timeoutRef.current = setTimeout(() => {
      setCurrentPage("main");
      setShowGuide(false);
    }, TIMER_SECONDS * 1000);
  }, []);

  useEffect(() => {
    if (currentPage === "main") return;
    resetTimeout();
    let intervalId = setInterval(() => {
      setRemainingTime((prev) => {
        if (prev > 0) {
          console.log(`타이머 남은 시간: ${prev}초`);
          return prev - 1;
        } else {
          return 0;
        }
      });
    }, 1000);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      clearInterval(intervalId);
    };
  }, [currentPage, resetTimeout]);

  useEffect(() => {
    if (currentPage === "main") return;
    const handleUserInput = () => {
      resetTimeout();
    };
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

  // 제출 버튼 동작 전역 처리
  const handleSubmit = useCallback(() => {
    if (resetTimeout) resetTimeout();
    setCurrentPage("processing");
    setIsSubmitDisabled(true);
    setTimeout(() => setIsSubmitDisabled(false), DISABLE_SECONDS * 1000); // 비활성화 시간 상수 사용
  }, [resetTimeout]);

  return (
    <div style={{ userSelect: "none" }}>
      {currentPage === "main" && (
        <MainPage
          setCurrentPage={setCurrentPage}
          showGuide={showGuide}
          setShowGuide={setShowGuide}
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
          isSubmitDisabled={isSubmitDisabled}
          showSubmitModal={showSubmitModal}
          setShowSubmitModal={setShowSubmitModal}
          handleSubmit={handleSubmit}
        />
      )}
      {currentPage === "processing" && (
        <ProcessingPage setCurrentPage={setCurrentPage} />
      )}
      {currentPage === "complete" && (
        <CompletePage
          setCurrentPage={setCurrentPage}
          resetTimeout={resetTimeout}
        />
      )}
    </div>
  );
};

export default App;
