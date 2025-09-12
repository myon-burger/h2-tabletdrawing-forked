// 1. React 및 외부 라이브러리
import React, { useEffect, useState, useRef } from "react";

// 2. 외부 UI/아이콘
// import { CheckCircle } from "lucide-react";

// 3. 프로젝트 내부 코드
import SubmitDisabledModal from "../components/Modals/SubmitDisabledModal";
import GuideModal from "../components/Modals/GuideModal";
import QueueInfo from "../components/QueueInfo";
import { MAX_SUBMIT_COUNT } from "../data/constants";

// 4. 스타일 및 리소스
import styles from "../styles/MainPage.module.css";

const MainPage = ({
  setCurrentPage,
  // showGuide,
  // setShowGuide,
  queueCount,
  queueTime,
}) => {
  const [showSubmitDisable, setshowSubmitDisable] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const videoRef = useRef(null);
  // 페이지가 로딩될 때 비디오를 미리 load
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, []);

  // 가이드 오버레이 닫기
  // const handleGuideClose = () => setShowGuide(false);
  // 가이드 확인 후 드로잉 페이지로 이동
  const handleGuideConfirm = () => {
    setShowGuide(false);
    setCurrentPage("drawing");
  };

  const handleStartClick = () => {
    if (queueCount >= MAX_SUBMIT_COUNT) {
      setshowSubmitDisable(true);
    } else {
      setShowGuide(true);
    }
  };

  return (
    <div className={styles.mainPage}>
      {/* 배경 영상 */}
      <video
        ref={videoRef}
        src={process.env.PUBLIC_URL + "/video/test.mp4"}
        className={styles.bgVideo}
        autoPlay
        muted
        loop
        preload="auto"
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
          {showGuide && <GuideModal onClose={handleGuideConfirm} />}
        </div>
      </div>
      {showSubmitDisable && (
        <SubmitDisabledModal
          onClose={() => setshowSubmitDisable(false)}
          queueCount={queueCount}
          queueTime={queueTime}
        />
      )}
    </div>
  );
};

export default MainPage;
