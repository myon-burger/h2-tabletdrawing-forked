import React from "react";
import commonStyles from "../.styles/Modals/_CommonModal.module.css";
import styles from "../.styles/Modals/GuideModal.module.css";

export default function GuideModal({ onClose }) {
  const steps = [
    {
      step: "Step 1",
      description: "캔버스에 자유롭게 그림을 그리세요",
      image: "/img/guide_line.png",
    },
    {
      step: "Step 2",
      description: "생성될 이미지의 스타일을 선택하세요",
      image: "/img/guide_grid.png",
    },
    {
      step: "Step 3",
      description: "나만의 미디어아트 생성 완료!",
      image: "/img/guide_nature.png",
    },
  ];

  return (
    <div className={`${commonStyles.modalOverlay} ${styles.modalOverlay}`}>
      <div className={`${commonStyles.modalBox} ${styles.modalBox}`}>
        <h3 className={commonStyles.modalTitle}>사용 가이드</h3>

        <div className={styles.contentWrapper}>
          <div className={styles.guideIconImage}>
            <img src="/icons/3.Circle(set)-b.png" alt="메인 이미지" />
          </div>

          <div className={styles.stepsContainer}>
            {steps.map((item, idx) => (
              <div key={idx} className={styles.stepColumn}>
                <div className={styles.stepNumber}>{item.step}</div>
                <p className={styles.stepDescription}>{item.description}</p>
                <div className={styles.stepImage}>
                  <img src={item.image} alt={item.step} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={commonStyles.buttonContainer}>
          <button
            className={`${commonStyles.buttonGray} ${commonStyles.button}`}
            onClick={onClose}
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
