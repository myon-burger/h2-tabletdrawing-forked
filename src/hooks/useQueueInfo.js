import { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";

export const WAIT_PER_ITEM = 90; // 영상 길이
export const MAX_SUBMIT_COUNT = 1; // 최대 제출 개수(개)
const REFRESH_INTERVAL = 100; // 초마다 갱신

export default function useQueueInfo() {
  const [queueCount, setQueueCount] = useState(0);
  const [queueTime, setQueueTime] = useState(0);

  // Firestore에서 일정 주기로 갱신
  useEffect(() => {
    let timer;
    const fetchQueue = async () => {
      try {
        const snapshot = await getDocs(collection(db, "drawings"));
        setQueueCount(snapshot.size);
        setQueueTime(snapshot.size * WAIT_PER_ITEM);
      } catch (err) {
        setQueueCount(0);
        setQueueTime(0);
      }
    };
    fetchQueue();
    timer = setInterval(fetchQueue, REFRESH_INTERVAL * 1000);
    return () => clearInterval(timer);
  }, []);

  // 대기시간 1초씩 감소
  useEffect(() => {
    if (queueTime > 0) {
      const timer = setInterval(() => {
        setQueueTime((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [queueTime]);

  return { queueCount, queueTime };
}
