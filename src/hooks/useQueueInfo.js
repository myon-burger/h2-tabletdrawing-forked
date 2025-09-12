import { useState, useEffect } from "react";
import { storage } from "../firebase";
import { listAll, ref } from "firebase/storage";
import { WAIT_PER_ITEM, REFRESH_INTERVAL } from "../data/constants";

export default function useQueueInfo() {
  const [queueCount, setQueueCount] = useState(0);
  const [queueTime, setQueueTime] = useState(0);

  // fetchQueue를 외부에서 쓸 수 있도록 선언부를 useEffect 밖으로 이동
  // queueCount만 갱신, queueTime은 최초 1회만 세팅
  const fetchQueue = async (setTime = false) => {
    try {
      const drawingsRef = ref(storage, "drawings");
      let count = 0;
      try {
        const res = await listAll(drawingsRef);
        count = res.items.length;
      } catch (err) {
        console.error("[useQueueInfo] Error in listAll:", err);
      }
      setQueueCount(count);
      if (setTime) setQueueTime(count * WAIT_PER_ITEM);
    } catch (err) {
      console.error("[useQueueInfo] Error fetching drawings count:", err);
      setQueueCount(0);
      if (setTime) setQueueTime(0);
    }
  };

  useEffect(() => {
    let timer;
    fetchQueue(true); // 최초 1회만 queueTime 세팅
    timer = setInterval(() => fetchQueue(false), REFRESH_INTERVAL * 1000);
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

  // refetch는 queueTime도 새로 세팅
  const refetch = () => fetchQueue(true);
  return { queueCount, queueTime, refetch };
}
