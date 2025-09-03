import React from "react";
import { HelpCircle, CheckCircle } from "lucide-react";
import styles from "../styles/MainPage.module.css";
import guideContent from "../guideContent";

const MainPage = ({ setCurrentPage, showGuide, setShowGuide }) => {
  return (
    <div className={styles.mainPage}>
      <video
        src={require("../video/test.mp4")}
        className={styles.bgVideo}
        autoPlay
        muted
        loop
      />
      <div className={styles.contentWrapper}>
        {/* 왼쪽 영역: gradient 배경, 반응형 텍스트, 도움말 */}
        <div className={styles.leftArea}>
          <h1 className={styles.title}>미디어 아트 스튜디오</h1>
          <p className={styles.subtitle}>당신만의 창작물을 만들어보세요</p>
          {/* 도움말 버튼 및 창 제거. 이후 시작하기 버튼 클릭 시 표시되도록 변경 예정 */}
          <button
            onClick={() => setShowGuide(true)}
            className={styles.startButton}
          >
            시작하기
          </button>
          {showGuide && (
            <div
              className={styles.guideOverlay}
              onClick={() => setShowGuide(false)}
            >
              <div
                className={styles.guideModal}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  className={styles.guideCloseButton}
                  onClick={() => setShowGuide(false)}
                  aria-label="닫기"
                >
                  ×
                </button>
                <h3 className={styles.guideTitle}>사용 가이드</h3>
                <ul className={styles.guideList}>
                  {guideContent.map((item, idx) => (
                    <li key={idx}>
                      <span className={styles.guideListIcon}>💡</span> {item}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => {
                    setShowGuide(false);
                    setCurrentPage("drawing");
                  }}
                  className={styles.guideConfirmButton}
                >
                  확인 <CheckCircle className={styles.guideCheckIcon} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MainPage;
