import { useState, useEffect, useCallback } from "react";
import { storage } from "../firebase";
import { listAll, ref } from "firebase/storage";
import { fetchConstants } from "../utils/constants";

export default function useQueueInfo() {
  const [queueCount, setQueueCount] = useState(0);
  const [queueTime, setQueueTime] = useState(0);
  const [waitPerItem, setWaitPerItem] = useState(90);
  const [refreshInterval, setRefreshInterval] = useState(20);

  // Firebase에서 상수값 가져오기
  useEffect(() => {
    const loadConstants = async () => {
      try {
        const constants = await fetchConstants([
          "WAIT_PER_ITEM",
          "QUEUE_REFRESH_INTERVAL",
        ]);
        if (constants.WAIT_PER_ITEM !== undefined) {
          setWaitPerItem(constants.WAIT_PER_ITEM);
        }
        if (constants.REFRESH_INTERVAL !== undefined) {
          setRefreshInterval(constants.REFRESH_INTERVAL);
        }
      } catch (err) {
        console.error("[useQueueInfo] Error loading constants:", err);
      }
    };
    loadConstants();
  }, []);

  const fetchQueue = useCallback(
    async (setTime = false) => {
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
        if (setTime) setQueueTime(count * waitPerItem);
      } catch (err) {
        console.error("[useQueueInfo] Error fetching drawings count:", err);
        setQueueCount(0);
        if (setTime) setQueueTime(0);
      }
    },
    [waitPerItem]
  );

  useEffect(() => {
    let timer;
    fetchQueue(true);
    timer = setInterval(() => fetchQueue(false), refreshInterval * 1000);
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [refreshInterval, fetchQueue]);

  useEffect(() => {
    if (queueTime > 0) {
      const timer = setInterval(() => {
        setQueueTime((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [queueTime]);

  const refetch = useCallback(() => fetchQueue(true), [fetchQueue]);
  return { queueCount, queueTime, refetch };
}
