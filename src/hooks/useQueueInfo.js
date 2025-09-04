import { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";

const WAIT_PER_ITEM = 90;

export default function useQueueInfo() {
  const [queueCount, setQueueCount] = useState(0);
  const [queueTime, setQueueTime] = useState(0);

  useEffect(() => {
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
  }, []);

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
