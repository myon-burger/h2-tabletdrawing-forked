import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { loadConstants } from "../store/slices/constantsSlice";

/**
 * 앱 초기화 Hook
 * - Firebase에서 모든 상수 값을 가져와 Redux 상태에 저장
 */
const useAppInitializer = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(loadConstants());
  }, [dispatch]);
};

export default useAppInitializer;
