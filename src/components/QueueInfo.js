import React from "react";
import styles from "../styles/QueueInfo.module.css";

const WAIT_PER_ITEM = 90;

export default function QueueInfo({ queueCount, queueTime }) {
  if (queueTime <= 0 || queueCount <= 0) return null;
  const minutes = Math.floor(queueTime / 60);
  const seconds = queueTime % 60;
  const percent =
    queueTime > 0 ? (queueTime / (queueCount * WAIT_PER_ITEM)) * 100 : 0;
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
