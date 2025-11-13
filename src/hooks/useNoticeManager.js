import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setNoticeMessage } from "../store/slices/appSlice";
import { noticeManager } from "../utils/NoticeManager";

/**
 * 알림 메시지 구독 Hook
 * - NoticeManager의 메시지를 Redux 상태와 동기화
 */
const useNoticeManager = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const unsubscribe = noticeManager.subscribe((notice) => {
      dispatch(setNoticeMessage(notice)); // { type: 'info' | 'warning', message: string }
    });
    return unsubscribe;
  }, [dispatch]);
};

export default useNoticeManager;
