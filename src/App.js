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
  // const [showGuide, setShowGuide] = useState(false);
  // const [brushSize, setBrushSize] = useState(3);
  const [, setRemainingTime] = useState(TIMER_SECONDS);
  const [submitImageUrl, setSubmitImageUrl] = useState(null); // 추가: 제출 이미지 상태

  const [islandNo, setIslandNo] = useState(null);

  // 제출 버튼 및 모달 상태
  // const [isSubmitDisabled, setIsSubmitDisabled] = useState(false); // 제출 비활성화 관련 주석 처리
  // const [showSubmitModal, setShowSubmitModal] = useState(false);

  // 대기열 변수 관리
  const { queueCount, queueTime, refetch } = useQueueInfo();
  // 메인 페이지로 '진입'할 때만 refetch 실행
  const prevPageRef = useRef(currentPage);
  useEffect(() => {
    if (prevPageRef.current !== "main" && currentPage === "main" && refetch) {
      refetch();
    }
    prevPageRef.current = currentPage;
  }, [currentPage, refetch]);

  // 타이머 관리
  const timeoutRef = useRef(null);
  /**
   * 비활성 타임아웃을 리셋하는 함수입니다.
   *
   * 이 함수는 기존에 설정된 타임아웃을 해제하고, 남은 시간을 초기 타이머 값으로 재설정한 뒤,
   * 새로운 타임아웃을 설정합니다. 타임아웃이 만료되면 사용자를 "main" 페이지로 이동시키고
   * 안내(guide)를 숨깁니다. 주로 사용자의 비활성 상태가 일정 시간 지속되는 것을 방지하기 위해 사용됩니다.
   */
  const resetTimeout = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setRemainingTime(TIMER_SECONDS);
    timeoutRef.current = setTimeout(() => {
      setCurrentPage("main");
      // setShowGuide(false);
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
  // const handleSubmit = useCallback(
  //   (error, imageDataUrl) => {
  //     if (resetTimeout) resetTimeout();
  //     if (!error && imageDataUrl) {
  //       setSubmitImageUrl(imageDataUrl);
  //     }
  //     // error가 있으면 경고는 DrawingPage에서 처리
  //   },
  //   [resetTimeout]
  // );

  return (
    <div style={{ userSelect: "none" }}>
      {currentPage === "main" && (
        <MainPage
          setCurrentPage={setCurrentPage}
          // showGuide={showGuide}
          // setShowGuide={setShowGuide}
          queueCount={queueCount}
          queueTime={queueTime}
        />
      )}
      {currentPage === "drawing" && (
        <DrawingPage
          setCurrentPage={setCurrentPage}
          // showGuide={showGuide}
          // setShowGuide={setShowGuide}
          // brushSize={brushSize}
          // setBrushSize={setBrushSize}
          // resetTimeout={resetTimeout}
          // showSubmitModal={showSubmitModal}
          // setShowSubmitModal={setShowSubmitModal}
          submitImageUrl={submitImageUrl}
          setSubmitImageUrl={setSubmitImageUrl}
          queueCount={queueCount}
          queueTime={queueTime}
          setIslandNo={setIslandNo}
        />
      )}
      {/* processing 페이지 분기 제거: 모달로 대체됨 */}
      {currentPage === "complete" && (
        <CompletePage
          setCurrentPage={setCurrentPage}
          // resetTimeout={resetTimeout}
          imageUrl={submitImageUrl}
          islandNo={islandNo}
        />
      )}
    </div>
  );
};

export default App;
