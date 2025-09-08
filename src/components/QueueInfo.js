import React, { useRef, useEffect } from "react";
import styles from "../styles/QueueInfo.module.css";

export default function QueueInfo({ queueCount, queueTime }) {
  const maxTimeRef = useRef(queueTime);

  useEffect(() => {
    if (queueTime > maxTimeRef.current) {
      maxTimeRef.current = queueTime;
    }
    if (queueCount === 0) {
      maxTimeRef.current = 0;
    }
  }, [queueTime, queueCount]);

  if (queueTime <= 0 || queueCount <= 0 || maxTimeRef.current === 0)
    return null;
  const minutes = Math.floor(queueTime / 60);
  const seconds = queueTime % 60;
  const percent = Math.max(
    0,
    Math.min(100, (queueTime / maxTimeRef.current) * 100)
  );
  return (
    <div className={styles.queueInfoWrapper}>
      <div className={styles.queueText}>
        <strong>{queueCount}개 남음</strong> · 예상 대기시간: {minutes}:
        {seconds.toString().padStart(2, "0")}
      </div>
      <div className={styles.progressBarOuter}>
        <div
          className={styles.progressBarInner}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
