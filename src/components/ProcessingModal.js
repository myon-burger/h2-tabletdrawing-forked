import React from "react";
import commonStyles from "../.styles/Modals/_CommonModal.module.css";
import styles from "../.styles/Modals/ProcessingModal.module.css";

// 좌에서 우로 이동하는 점들 로딩 애니메이션
const HorizontalDotsLoader = () => (
  <svg width="200" height="40" viewBox="0 0 200 40">
    {[0, 1, 2, 3, 4].map((i) => {
      const cx = 30 + i * 35;
      const colors = ["#d1d5db", "#9ca3af", "#6b7280", "#60a5fa", "#3b82f6"];

      return (
        <circle key={i} cx={cx} cy="20" r="8" fill={colors[i]}>
          <animate
            attributeName="opacity"
            values="0;1;1;0"
            dur="2s"
            begin={`${i * 0.15}s`}
            repeatCount="indefinite"
          />
        </circle>
      );
    })}
  </svg>
);

const ProcessingModal = ({ imageUrl, queueCount }) => {
  return (
    <div className={commonStyles.modalOverlay}>
      <div className={`${commonStyles.modalBox} ${styles.modalBox}`}>
        {/* 상단: 라벨 영역 */}
        <div className={styles.labelSection}>
          <h2 className={styles.title}>{"미디어아트 생성 중"}</h2>
          {queueCount > 0 ? (
            <p className={styles.queueInfo}>
              내가 그린 그림이 {queueCount}번째로 대기중!
            </p>
          ) : (
            <p className={styles.desc}>잠시만 기다려주세요...</p>
          )}
        </div>

        {/* 하단: 이미지 생성 표시 영역 */}
        <div className={styles.imageSection}>
          {/* 왼쪽: 회색 라운딩 박스에 유저 그림 */}
          <div className={styles.imageBox}>
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="user drawing"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <span>📝</span>
            )}
          </div>

          {/* 가운데: 좌에서 우로 이동하는 점들 애니메이션 */}
          <div className={styles.loaderBox}>
            <HorizontalDotsLoader />
          </div>

          {/* 오른쪽: 파란색 그라데이션 박스에 생성 아이콘 */}
          <div className={styles.resultBox}>
            <svg className={styles.iconSvg} viewBox="0 0 24 24">
              <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessingModal;
