// 1. React 및 외부 라이브러리
import React, { useEffect, useState } from "react";

// 2. 외부 UI/아이콘
import { CheckCircle } from "lucide-react";

// 3. 프로젝트 내부 코드
import guideContent from "../guideContent";
// import { db } from "../firebase";
// import { collection, getDocs } from "firebase/firestore";
import QueueInfo from "../components/QueueInfo";
import SubmitDisabledModal from "../modals/SubmitDisabledModal";
import { MAX_SUBMIT_COUNT } from "../hooks/useQueueInfo";

// 4. 스타일 및 리소스
import styles from "../styles/MainPage.module.css";

const MainPage = ({
  setCurrentPage,
  showGuide,
  setShowGuide,
  queueCount,
  queueTime,
}) => {
  const [showQueueModal, setShowQueueModal] = useState(false);

  // useEffect(() => {
  //   const fetchQueue = async () => {
  //     try {
  //       const snapshot = await getDocs(collection(db, "drawings"));
  //       setQueueCount(snapshot.size);
  //       setQueueTime(snapshot.size * WAIT_PER_ITEM);
  //     } catch (err) {
  //       setQueueCount(0);
  //       setQueueTime(0);
  //     }
  //   };
  //   fetchQueue();
  // }, []);

  // useEffect(() => {
  //   if (queueTime > 0) {
  //     const timer = setInterval(() => {
  //       setQueueTime((prev) => (prev > 0 ? prev - 1 : 0));
  //     }, 1000);
  //     return () => clearInterval(timer);
  //   }
  // }, [queueTime]);

  // 가이드 오버레이 닫기
  const handleGuideClose = () => setShowGuide(false);
  // 가이드 확인 후 드로잉 페이지로 이동
  const handleGuideConfirm = () => {
    setShowGuide(false);
    setCurrentPage("drawing");
  };

  const handleStartClick = () => {
    if (queueCount >= MAX_SUBMIT_COUNT) {
      setShowQueueModal(true);
    } else {
      setShowGuide(true);
    }
  };

  return (
    <div className={styles.mainPage}>
      {/* 배경 영상 */}
      <video
        src={require("../video/test.mp4")}
        className={styles.bgVideo}
        autoPlay
        muted
        loop
      />
      <div className={styles.contentWrapper}>
        <div className={styles.leftArea}>
          <div className={styles.leftSection}>
            <h1 className={styles.title}>미디어 아트 스튜디오</h1>
            <p className={styles.subtitle}>당신만의 창작물을 만들어보세요</p>
          </div>
          <div className={styles.rightSection}>
            <QueueInfo queueCount={queueCount} queueTime={queueTime} />
            <button onClick={handleStartClick} className={styles.startButton}>
              시작하기
            </button>
          </div>
          {/* 가이드 오버레이 */}
          {showGuide && (
            <div className={styles.guideOverlay} onClick={handleGuideClose}>
              <div
                className={styles.guideModal}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  className={styles.guideCloseButton}
                  onClick={handleGuideClose}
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
                  onClick={handleGuideConfirm}
                  className={styles.guideConfirmButton}
                >
                  확인 <CheckCircle className={styles.guideCheckIcon} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {showQueueModal && (
        <SubmitDisabledModal
          onClose={() => setShowQueueModal(false)}
          queueCount={queueCount}
          queueTime={queueTime}
        />
      )}
    </div>
  );
};

export default MainPage;
