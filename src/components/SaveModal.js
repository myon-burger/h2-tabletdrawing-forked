import React from "react";
import commonStyles from "../.styles/Modals/_CommonModal.module.css";
import styles from "../.styles/Modals/SaveModal.module.css";

const SaveModal = ({ onClose, imageUrl, qrImageUrl }) => {
  return (
    <div className={commonStyles.modalOverlay} onClick={onClose}>
      <div
        className={`${commonStyles.modalBox} ${styles.modalBox}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.contentWrapper}>
          <div className={styles.imageSection}>
            <div className={styles.imageBlock}>
              <h3 className={styles.imageTitle}>생성된 미디어아트</h3>
              <div className={styles.imageContainer}>
                <img
                  src={imageUrl}
                  alt="생성된 미디어아트"
                  className={styles.image}
                />
              </div>
            </div>

            <div className={styles.imageBlock}>
              <h3 className={styles.imageTitle}>결과 저장하기</h3>
              <div className={styles.imageContainer}>
                {qrImageUrl ? (
                  <img
                    src={qrImageUrl}
                    alt="QR 코드"
                    className={styles.image}
                  />
                ) : (
                  <p>QR 코드 생성 중...</p>
                )}
              </div>
            </div>
          </div>

          <div className={commonStyles.buttonContainer}>
            <button
              className={`${commonStyles.buttonGray} ${commonStyles.button}`}
              onClick={onClose}
            >
              이전으로
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SaveModal;
