// 1. React 및 외부 라이브러리
import React, { useEffect, useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { setCurrentPage } from "../store/slices/appSlice";
import AdminModal from "../components/AdminModal";
import styles from "../.styles/MainPage.module.css";

// ============================================================================
// 페이지 구조 설정
// ============================================================================
const PAGE_CONFIG = {
  background: {
    type: "video", // "video" | "image"
    src: "/video/test.mp4",
    // src: "/images/background.jpg", // 이미지로 바꿀 경우
  },
  content: {
    title: "AI 인터랙티브 아트",
    subtitle: "그려서 만드는 나만의 여수섬 미디어아트",
    buttonText: "시작하기",
  },
  admin: {
    tapCount: 3,
    tapTimeout: 500,
  },
};

// ============================================================================
// 메인 컴포넌트
// ============================================================================
const MainPage = () => {
  const dispatch = useDispatch();
  const videoRef = useRef(null);
  const tapTimeout = useRef(null);

  const [adminTapCount, setAdminTapCount] = useState(0);
  const [showAdmin, setShowAdmin] = useState(false);

  // 페이지가 로딩될 때 비디오를 미리 load
  useEffect(() => {
    if (PAGE_CONFIG.background.type === "video" && videoRef.current) {
      videoRef.current.load();
    }
  }, []);

  const handleStartClick = () => {
    dispatch(setCurrentPage("drawing"));
  };

  // 우상단 투명 버튼 클릭 핸들러
  const handleAdminTap = () => {
    if (adminTapCount === 0) {
      // 첫 탭 시 타이머 시작
      if (tapTimeout.current) clearTimeout(tapTimeout.current);
      tapTimeout.current = setTimeout(
        () => setAdminTapCount(0),
        PAGE_CONFIG.admin.tapTimeout
      );
    }

    setAdminTapCount((prev) => {
      const next = prev + 1;
      if (next === PAGE_CONFIG.admin.tapCount) {
        setShowAdmin(true);
        if (tapTimeout.current) clearTimeout(tapTimeout.current);
        return 0;
      }
      return next;
    });
  };

  return (
    <div className={styles.mainPage}>
      {/* 관리자 모달 */}
      {showAdmin && <AdminModal onClose={() => setShowAdmin(false)} />}

      {/* 배경 레이어 */}
      <div className={styles.backgroundLayer}>
        {PAGE_CONFIG.background.type === "video" ? (
          <video
            ref={videoRef}
            src={process.env.PUBLIC_URL + PAGE_CONFIG.background.src}
            className={styles.bgMedia}
            autoPlay
            muted
            loop
            preload="auto"
          />
        ) : (
          <img
            src={process.env.PUBLIC_URL + PAGE_CONFIG.background.src}
            alt="배경"
            className={styles.bgMedia}
          />
        )}
      </div>

      {/* 오버레이 레이어 */}
      <div className={styles.overlayLayer} />

      {/* 콘텐츠 레이어 */}
      <div className={styles.contentLayer}>
        {/* 상단: 타이틀 영역 */}
        <div className={styles.topSection}>
          <p className={styles.subtitle}>{PAGE_CONFIG.content.subtitle}</p>
          <h1 className={styles.title}>{PAGE_CONFIG.content.title}</h1>
        </div>

        {/* 하단: 버튼 영역 */}
        <div className={styles.bottomSection}>
          <button onClick={handleStartClick} className={styles.startButton}>
            {PAGE_CONFIG.content.buttonText}
          </button>
        </div>
      </div>

      {/* 관리자 버튼 (우상단 숨김) */}
      <button
        className={styles.hiddenAdminButton}
        onClick={handleAdminTap}
        aria-label="관리자 진입"
        tabIndex={-1}
      />
    </div>
  );
};

export default MainPage;
