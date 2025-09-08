import { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";

import { WAIT_PER_ITEM, REFRESH_INTERVAL } from "../data/constants";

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
        let totalTime = 0;
        snapshot.forEach((doc) => {
          const data = doc.data();
          if (typeof data.runningTime === "number") {
            totalTime += data.runningTime;
          }
        });
        setQueueTime(totalTime);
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
