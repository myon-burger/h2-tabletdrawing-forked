import React from "react";
import commonStyles from "../.styles/Modals/_CommonModal.module.css";
import styles from "../.styles/Modals/ProcessingModal.module.css";

// 좌에서 우로 이동하는 점들 로딩 애니메이션
const HorizontalDotsLoader = () => {
  const width = 300;
  const dotCount = 6;
  const spacing = width / (dotCount + 1);

  // 애니메이션 설정
  const animationDuration = 2; // 전체 애니메이션 주기 (초)
  const delayBetweenDots = 0.15; // 점들 사이의 시작 지연 시간 (초)
  const opacityPattern = "0;1;1;0"; // 투명도 변화 패턴 (페이드인-유지-페이드아웃)

  const colors = [
    "#f2f2f2",
    "#cccccc",
    "#999999",
    "#7391ba",
    "#4e8bde",
    "#2886f8",
  ];

  return (
    <svg width={width} height="40" viewBox={`0 0 ${width} 40`}>
      {Array.from({ length: dotCount }).map((_, i) => {
        const cx = spacing * (i + 1);

        return (
          <circle
            key={i}
            cx={cx}
            cy="20"
            r="8"
            fill={colors[i % colors.length]}
          >
            <animate
              attributeName="opacity"
              values={opacityPattern}
              dur={`${animationDuration}s`}
              begin={`${i * delayBetweenDots}s`}
              repeatCount="indefinite"
            />
          </circle>
        );
      })}
    </svg>
  );
};

const ProcessingModal = ({ imageUrl, queueCount }) => {
  return (
    <div className={commonStyles.modalOverlay}>
      <div className={`${commonStyles.modalBox} ${styles.modalBox}`}>
        {/* 상단: 라벨 영역 */}
        <div className={styles.labelSection}>
          <h2 className={styles.title}>{"미디어아트 생성 중"}</h2>
          {queueCount > 0 ? (
            <p className={styles.queueInfo}>
              내가 그린 그림이{" "}
              <span
                style={{
                  color: "#2886f8e3",
                  fontSize: "1.15em",
                  fontWeight: "bold",
                }}
              >
                {queueCount}번째
              </span>
              로 대기중!
            </p>
          ) : (
            <p className={styles.queueInfo}>최대 1분까지 소요될 수 있습니다</p>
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
            <img
              src="/icons/generate.svg"
              alt="생성 중"
              style={{ width: "50%", height: "50%", objectFit: "cover" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessingModal;
