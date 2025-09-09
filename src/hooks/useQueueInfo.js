import { useState, useEffect } from "react";
import { storage } from "../firebase";
import { listAll, ref } from "firebase/storage";
import { WAIT_PER_ITEM, REFRESH_INTERVAL } from "../data/constants";

export default function useQueueInfo() {
  const [queueCount, setQueueCount] = useState(0);
  const [queueTime, setQueueTime] = useState(0);

  useEffect(() => {
    let timer;

    const fetchQueue = async () => {
      try {
        // Count files in 'drawings' folder in Firebase Storage
        const drawingsRef = ref(storage, "drawings");
        let count = 0;
        try {
          const res = await listAll(drawingsRef);
          count = res.items.length;
          // console.log("[useQueueInfo] drawings count:", count);
        } catch (err) {
          console.error("[useQueueInfo] Error in listAll:", err);
        }
        setQueueCount(count);
        setQueueTime(count * WAIT_PER_ITEM);
      } catch (err) {
        console.error("[useQueueInfo] Error fetching drawings count:", err);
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
