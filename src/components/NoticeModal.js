import React, { useEffect, useState } from "react";
import { noticeManager } from "../utils/NoticeManager";
import commonStyles from "../.styles/Modals/_CommonModal.module.css";
import styles from "../.styles/Modals/NoticeModal.module.css";

export default function NoticeModal() {
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const unsubscribe = noticeManager.subscribe((notice) => {
      setNotice(notice);
    });
    return unsubscribe;
  }, []);

  if (!notice) return null;

  const { type, message, title } = notice;
  const isWarning = type === "warning";
  const displayTitle = title || (isWarning ? "알림" : "확인해주세요");

  const handleConfirm = () => {
    noticeManager.confirm();
    setNotice(null);
  };

  const handleClose = () => {
    noticeManager.close();
    setNotice(null);
  };

  return (
    <div
      className={commonStyles.modalOverlay}
      onClick={isWarning ? handleClose : undefined}
    >
      <div
        className={commonStyles.modalBox}
        onClick={(e) => e.stopPropagation()}
      >
        {displayTitle && (
          <h2 className={commonStyles.modalTitle}>{displayTitle}</h2>
        )}
        <p className={styles.message}>{message}</p>
        <div className={commonStyles.buttonContainer}>
          {!isWarning ? (
            <>
              <button
                onClick={handleClose}
                className={`${commonStyles.button} ${commonStyles.buttonSecondary}`}
              >
                아니오
              </button>
              <button
                onClick={handleConfirm}
                className={`${commonStyles.button} ${commonStyles.buttonPrimary}`}
              >
                네
              </button>
            </>
          ) : (
            <button
              onClick={handleClose}
              className={`${commonStyles.button} ${commonStyles.buttonPrimary}`}
            >
              확인
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
