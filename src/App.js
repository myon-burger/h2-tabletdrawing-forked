// 1. React 및 외부 라이브러리
import React, { useState, useRef, useEffect, useCallback } from "react";

// 2. 프로젝트 내부 페이지 컴포넌트
import MainPage from "./pages/MainPage";
import DrawingPage from "./pages/DrawingPage";
import CompletePage from "./pages/CompletePage";
import { warningManager } from "./managers/WarningManager";
import WarningModal from "./components/Modals/WarningModal";
import useQueueInfo from "./hooks/useQueueInfo";

// 3. 상수 정의
import { fetchConstant } from "./utils/constants";

/**
 * App 컴포넌트
 * - 페이지 전환, 타이머, 제출 이미지 상태 관리
 */
const App = () => {
  // 페이지 및 상태 관리
  const [currentPage, setCurrentPage] = useState("main");
  const [MAIN_SCREEN_TIMEOUT_SECONDS, setMainScreenTimeoutSeconds] =
    useState(60); // 기본값
  const [, setRemainingTime] = useState(MAIN_SCREEN_TIMEOUT_SECONDS);
  const [submitImageUrl, setSubmitImageUrl] = useState(null);
  const [islandNo, setIslandNo] = useState(null);
  const [warningMessage, setWarningMessage] = useState();

  // 대기열 정보
  const { queueCount, queueTime, refetch } = useQueueInfo();

  // 상수 fetch
  useEffect(() => {
    fetchConstant("MAIN_SCREEN_TIMEOUT_SECONDS").then((v) => {
      if (typeof v === "number") setMainScreenTimeoutSeconds(v);
    });
  }, []);

  // 메인 페이지 진입 시 대기열 정보 갱신
  const prevPageRef = useRef(currentPage);
  useEffect(() => {
    if (prevPageRef.current !== "main" && currentPage === "main" && refetch) {
      refetch();
    }
    prevPageRef.current = currentPage;
  }, [currentPage, refetch]);

  // 타이머 관리
  const timeoutRef = useRef(null);
  const resetTimeout = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setRemainingTime(MAIN_SCREEN_TIMEOUT_SECONDS);
    timeoutRef.current = setTimeout(() => {
      setCurrentPage("main");
    }, MAIN_SCREEN_TIMEOUT_SECONDS * 1000);
  }, [MAIN_SCREEN_TIMEOUT_SECONDS]);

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

  useEffect(() => {
    const unsubscribe = warningManager.subscribe(setWarningMessage);
    return unsubscribe;
  }, []);

  return (
    <div style={{ userSelect: "none" }}>
      {currentPage === "main" && (
        <MainPage
          setCurrentPage={setCurrentPage}
          queueCount={queueCount}
          queueTime={queueTime}
        />
      )}
      {currentPage === "drawing" && (
        <DrawingPage
          setCurrentPage={setCurrentPage}
          submitImageUrl={submitImageUrl}
          setSubmitImageUrl={setSubmitImageUrl}
          queueCount={queueCount}
          queueTime={queueTime}
          setIslandNo={setIslandNo}
        />
      )}
      {currentPage === "complete" && (
        <CompletePage
          setCurrentPage={setCurrentPage}
          imageUrl={submitImageUrl}
          islandNo={islandNo}
        />
      )}
      {warningMessage && (
        <WarningModal
          message={warningMessage}
          onClose={() => setWarningMessage(undefined)}
        />
      )}
    </div>
  );
};

export default App;
