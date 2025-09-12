import React from "react";
import styles from "../../styles/CompletePage.module.css";

const InfoModal = ({ open, onClose, title, content, imageSrc }) => {
  if (!open) return null;
  // public 폴더 기준 경로로 배경 이미지 적용
  console.log(imageSrc);
  return (
    <div
      className={styles.infoModalOverlay}
      onClick={onClose}
      style={{
        zIndex: 9999,
      }}
    >
      <div
        className={styles.infoModal}
        onClick={(e) => e.stopPropagation()}
        style={
          imageSrc
            ? {
                backgroundImage: `url(${imageSrc})`,
                backgroundRepeat: "no-repeat",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : {}
        }
      >
        <div className={styles.infoModalWhiteLayer} />
        <div className={styles.infoModalInnerContent}>
          <div className={styles.infoModalTitle}>{title}</div>
          <div className={styles.infoModalContent}>
            {content.split("\n").map((line, i) => (
              <span key={i}>
                {line}
                <br />
              </span>
            ))}
          </div>
          <button className={styles.infoModalCloseBtn} onClick={onClose}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

export default InfoModal;
