import { useRef, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  setCurrentPage,
  setRemainingTime,
  decrementRemainingTime,
} from "../store/slices/appSlice";
import { selectConstant } from "../store/slices/constantsSlice";
import { closeAllModals } from "../store/slices/modalSlice"; // 추가

/**
 * 페이지 타이머 관리 Hook
 * - 일정 시간 후 자동으로 메인 페이지로 이동
 * - 사용자 입력 시 타이머 리셋
 */
const usePageTimer = (currentPage) => {
  const dispatch = useDispatch();
  const mainScreenTimeoutSeconds = useSelector(
    selectConstant("MAIN_SCREEN_TIMEOUT_SECONDS")
  );

  const timeoutRef = useRef(null);

  // 타이머 리셋 함수
  const resetTimeout = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    dispatch(setRemainingTime(mainScreenTimeoutSeconds));
    timeoutRef.current = setTimeout(() => {
      dispatch(setCurrentPage("main"));
      dispatch(closeAllModals()); // 메인으로 갈 때 모든 모달 닫기
    }, mainScreenTimeoutSeconds * 1000);
  }, [mainScreenTimeoutSeconds, dispatch]);

  // 타이머 및 카운트다운 관리
  useEffect(() => {
    if (currentPage === "main") return;

    resetTimeout();
    const intervalId = setInterval(() => {
      dispatch(decrementRemainingTime());
    }, 1000);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      clearInterval(intervalId);
    };
  }, [currentPage, resetTimeout, dispatch]);

  // 사용자 입력 이벤트 리스너
  useEffect(() => {
    if (currentPage === "main") return;

    const handleUserInput = () => resetTimeout();
    const events = [
      "mousemove",
      "mousedown",
      "keydown",
      "touchstart",
      "touchmove",
      "touchend",
    ];

    events.forEach((event) => window.addEventListener(event, handleUserInput));

    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, handleUserInput)
      );
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [currentPage, resetTimeout]);
};

export default usePageTimer;
