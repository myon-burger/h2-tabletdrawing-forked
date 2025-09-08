import React from "react";
import styles from "../../styles/DrawingPage.module.css";

/**
 * 경고 메시지 모달
 * @param {string} message - 표시할 경고 메시지
 * @param {function} onClose - 닫기 콜백
 */
export default function WarningModal({ message, onClose }) {
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalBox}>
        <div className={styles.modalMessage}>{message}</div>
        <button className={styles.modalButton} onClick={onClose}>
          확인
        </button>
      </div>
    </div>
  );
}
