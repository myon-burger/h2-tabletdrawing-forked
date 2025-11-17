// 1. React 및 외부 라이브러리
import React, { useEffect, useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { setCurrentPage } from "../store/slices/appSlice";
import AdminModal from "../components/AdminModal";
import styles from "../.styles/MainPage.module.css";

// ============================================================================
// Constants
// ============================================================================
const PAGE_CONFIG = {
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
// Utilities
// ============================================================================
/**
 * URL에서 미디어 타입 감지
 */
const getMediaType = (url) => {
  if (!url) return "image";
  const extension = url.split("?")[0].split(".").pop().toLowerCase();
  const videoExtensions = ["mp4", "webm", "ogg", "mov", "avi"];
  return videoExtensions.includes(extension) ? "video" : "image";
};

// ============================================================================
// Custom Hooks
// ============================================================================
/**
 * 비디오 로딩 상태 관리 훅
 */
const useVideoLoadingState = (videoRef, mediaType) => {
  const [isVideoReady, setIsVideoReady] = useState(false);

  useEffect(() => {
    if (mediaType !== "video" || !videoRef.current) {
      setIsVideoReady(true);
      return;
    }

    const video = videoRef.current;

    const handleCanPlay = () => {
      setIsVideoReady(true);
    };

    video.addEventListener("canplay", handleCanPlay);

    // 이미 로드된 경우
    if (video.readyState >= 3) {
      setIsVideoReady(true);
    }

    return () => {
      video.removeEventListener("canplay", handleCanPlay);
      setIsVideoReady(false);
    };
  }, [mediaType, videoRef]);

  return isVideoReady;
};

/**
 * 비디오 자동 재생 관리 훅
 */
const useVideoAutoplay = (
  videoRef,
  preloadedMediaRef,
  mediaType,
  backgroundUrl
) => {
  const playAttempted = useRef(false);

  useEffect(() => {
    if (
      mediaType === "video" &&
      videoRef.current &&
      preloadedMediaRef?.current
    ) {
      // 이미 재생 시도했으면 스킵
      if (playAttempted.current) return;

      const preloadedVideo = preloadedMediaRef.current;

      // src만 설정 (새로운 로드 요청 방지)
      if (videoRef.current.src !== preloadedVideo.src) {
        videoRef.current.src = preloadedVideo.src;
      }

      // 처음부터 재생
      videoRef.current.currentTime = 0;

      // 재생 시도
      const playPromise = videoRef.current.play();

      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            playAttempted.current = true;
          })
          .catch((err) => {
            // 사용자 인터랙션 후 재시도
            const playOnInteraction = () => {
              videoRef.current?.play().catch(() => {});
              document.removeEventListener("click", playOnInteraction);
              document.removeEventListener("touchstart", playOnInteraction);
            };
            document.addEventListener("click", playOnInteraction);
            document.addEventListener("touchstart", playOnInteraction);
          });
      }
    }

    // cleanup
    return () => {
      playAttempted.current = false;
    };
  }, [mediaType, backgroundUrl, preloadedMediaRef, videoRef]);
};

/**
 * 관리자 모달 토글 훅
 */
const useAdminModal = () => {
  const [adminTapCount, setAdminTapCount] = useState(0);
  const [showAdmin, setShowAdmin] = useState(false);
  const tapTimeout = useRef(null);

  const handleAdminTap = () => {
    if (adminTapCount === 0) {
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

  const closeAdminModal = () => setShowAdmin(false);

  return { showAdmin, handleAdminTap, closeAdminModal };
};

// ============================================================================
// 메인 컴포넌트
// ============================================================================
const MainPage = ({ backgroundUrl, preloadedMediaRef }) => {
  const dispatch = useDispatch();
  const videoRef = useRef(null);

  // ========== Media Type ==========
  const mediaType = backgroundUrl ? getMediaType(backgroundUrl) : null;

  // ========== Custom Hooks ==========
  const isVideoReady = useVideoLoadingState(videoRef, mediaType);
  useVideoAutoplay(videoRef, preloadedMediaRef, mediaType, backgroundUrl);
  const { showAdmin, handleAdminTap, closeAdminModal } = useAdminModal();

  // ========== Event Handlers ==========
  const handleStartClick = () => {
    dispatch(setCurrentPage("drawing"));
  };

  // ========== Render ==========
  return (
    <div className={styles.mainPage}>
      {/* 관리자 모달 */}
      {showAdmin && <AdminModal onClose={closeAdminModal} />}

      {/* 배경 레이어 */}
      {backgroundUrl && (
        <div className={styles.backgroundLayer}>
          {/* 비디오 */}
          {mediaType === "video" ? (
            <video
              ref={videoRef}
              className={`${styles.bgMedia} ${styles.bgVideo} ${
                isVideoReady ? styles.fadeIn : ""
              }`}
              muted
              loop
              playsInline
            />
          ) : (
            <img
              src={backgroundUrl}
              alt="배경"
              className={`${styles.bgMedia} ${styles.bgImage}`}
            />
          )}
        </div>
      )}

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
