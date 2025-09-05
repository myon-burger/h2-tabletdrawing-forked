import React from "react";
import { RotateCcw } from "lucide-react";
import styles from "../styles/CompletePage.module.css";

const CompletePage = ({ setCurrentPage, imageUrl }) => {
  const handleStartOver = () => setCurrentPage("drawing");
  const handleExit = () => window.location.reload();
  return (
    <div className={styles.completePageRoot}>
      <div className={styles.completePageSplit}>
        {/* 왼쪽: 텍스트/버튼 */}
        <div className={styles.completePageLeft}>
          <div className={styles.completePageCenter}>
            <div className={styles.completePageIcon}>🎨</div>
            <h2 className={styles.completePageTitle}>생성 완료!</h2>
            <p className={styles.completePageDesc}>
              당신만의 미디어아트가 완성되었습니다
            </p>
            <div className={styles.completePageBtnGroup}>
              <button
                onClick={handleStartOver}
                className={`${styles.completePageBtn} ${styles.completePageBtnRestart}`}
              >
                <RotateCcw style={{ width: "1.5rem", height: "1.5rem" }} />
                다시 하기
              </button>
              <button
                onClick={handleExit}
                className={`${styles.completePageBtn} ${styles.completePageBtnExit}`}
              >
                종료
              </button>
            </div>
          </div>
        </div>
        {/* 오른쪽: 제출 그림, 섬 사진, 섬 정보 */}
        <div className={styles.completePageRight}>
          <div className={styles.completePageImageSection}>
            {/* 제출 그림 (예시) */}
            <div className={styles.completePageImageBlock}>
              <div className={styles.completePageImageLabel}>제출한 그림</div>
              <div className={styles.completePageUserImage}>
                <img
                  src={imageUrl || process.env.PUBLIC_URL + "/img/test.png"}
                  alt="제출한 그림"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            </div>
            {/* 실제 섬 사진 (예시) */}
            <div className={styles.completePageImageBlock}>
              <div className={styles.completePageImageLabel}>매칭된 섬</div>
              <div className={styles.completePageIslandImage}>
                <img
                  src={process.env.PUBLIC_URL + "/img/test2.png"}
                  alt="섬 사진"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            </div>
          </div>
          {/* 섬 정보 */}
          <div className={styles.completePageIslandInfo}>
            <div className={styles.completePageInfoTitle}>'낭만의 섬' 초도</div>
            <div className={styles.completePageInfoPlaceholder}>
              초도는 여수 앞바다에 있는 신비로운 섬입니다. 섬 전체가 초록빛
              풀밭으로 덮여 있어 마치 바다 위에 떠 있는 거대한 잔디밭 같습니다.
              가장 큰 매력은 해안선을 따라 걷는 <b>'숨겨진 낭만길'</b>입니다. 이
              길 끝에는 몽돌 해변이 있어 아름다운 파도 소리를 들으며 잊지 못할
              석양을 볼 수 있습니다. 또한, 돌담과 밭이 남아 있는{" "}
              <b>'시간을 담은 마을'</b>도 유명합니다. 밤에는 마을 불빛과 별빛이
              어우러져 아름다운 풍경을 자아냅니다. 바쁜 일상에서 벗어나 조용한
              휴식을 원하는 사람에게 완벽한 장소입니다.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompletePage;
