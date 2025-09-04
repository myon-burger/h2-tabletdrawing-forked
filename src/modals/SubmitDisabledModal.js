import React from "react";
import styles from "../styles/DrawingPage.module.css";
import QueueInfo from "../components/QueueInfo";
import { MAX_SUBMIT_COUNT } from "../hooks/useQueueInfo";

const SubmitDisabledModal = ({ onClose, queueCount, queueTime }) => (
  <div className={styles.guideOverlay} onClick={onClose}>
    <div
      className={styles.guideBox}
      onClick={(e) => e.stopPropagation()}
      style={{
        border: "2px solid #f5b5b5", // 은은한 레드톤
        boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
        padding: "2.4rem 2rem",
        textAlign: "center",
        background: "#fff",
        borderRadius: "1rem",
      }}
    >
      <h3
        className={styles.guideTitle}
        style={{
          color: "#d64545", // 강조 레드
          fontWeight: 700,
          fontSize: "1.3rem",
          marginBottom: "1rem",
        }}
      >
        안내
      </h3>

      <p
        style={{
          color: "#444",
          fontSize: "1rem",
          marginBottom: "1.5rem",
          lineHeight: 1.6,
        }}
      >
        너무 많은 작품이 재생되고 있어요!
        <br />
        대기열이 <strong>{MAX_SUBMIT_COUNT}</strong>개 이하일 때만 시작할 수
        있습니다.
      </p>
      <QueueInfo queueCount={queueCount} queueTime={queueTime} />
      <button
        onClick={onClose}
        className={styles.guideConfirmButton}
        style={{
          background: "#d64545",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          padding: "0.6rem 1.6rem",
          fontWeight: 600,
          fontSize: "0.95rem",
          cursor: "pointer",
        }}
      >
        확인
      </button>
    </div>
  </div>
);

export default SubmitDisabledModal;
