import React, { useState, useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { FaHandPointer } from "react-icons/fa";
import styles from "../styles/CompletePage.module.css";
import InfoModal from "../components/Modals/InfoModal";
import ImageModal from "../components/Modals/ImageModal";
import islandInfo from "../data/islandInfo";
//import islandList from "../data/islandList.json";
// import { MAX_SUBMIT_COUNT } from "../data/constants";
import { fetchConstant } from "../utils/constants";
import useQueueInfo from "../hooks/useQueueInfo";

const CompletePage = ({ setCurrentPage, imageUrl, islandNo }) => {
  const [infoModal, setInfoModal] = useState(false);
  // 이미지 모달 상태: { open: bool, src: string|null, label: string|null }
  const [imgModal, setImgModal] = useState({
    open: false,
    src: null,
    label: null,
  });
  const [exceedModal, setExceedModal] = useState(false);
  const [maxSubmitCount, setMaxSubmitCount] = useState(null);
  const { queueCount } = useQueueInfo();

  useEffect(() => {
    fetchConstant("MAX_SUBMIT_COUNT").then((value) => {
      setMaxSubmitCount(value ?? 5); // 기본값 5
    });
  }, []);

  const handleStartOver = () => {
    // setExceedModal(true);
    if (maxSubmitCount !== null && queueCount >= maxSubmitCount) {
      setExceedModal(true);
    } else {
      setCurrentPage("drawing");
    }
  };

  const handleExit = () => window.location.reload();
  const infoTitle = islandInfo[islandNo]?.title || "";
  const infoContent = islandInfo[islandNo]?.content || "";

  // 실제 섬 사진 파일명 (islandNo에서 파일명 생성)
  const islandImgFile = String(islandNo).padStart(3, "0") + ".png";
  const islandImgSrc = process.env.PUBLIC_URL + `/islandImg/${islandImgFile}`;

  return (
    <>
      <QueueExceededModal open={exceedModal} setCurrentPage={setCurrentPage} />
      <InfoModal
        open={infoModal}
        onClose={() => setInfoModal(false)}
        title={infoTitle}
        content={infoContent}
        imageSrc={islandImgSrc}
      />
      <ImageModal
        open={imgModal.open}
        onClose={() => setImgModal({ open: false, src: null, label: null })}
        src={imgModal.src}
        label={imgModal.label}
        setInfoModal={setInfoModal}
      />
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
                <button
                  type="button"
                  className={styles.completePageImageButton}
                  onClick={() =>
                    setImgModal({
                      open: true,
                      src: imageUrl || process.env.PUBLIC_URL + "/img/test.png",
                      label: "제출한 그림",
                    })
                  }
                >
                  제출한 그림{" "}
                  <FaHandPointer
                    style={{
                      marginLeft: 6,
                      width: 18,
                      height: 18,
                      verticalAlign: "middle",
                    }}
                  />
                </button>
                <div className={styles.completePageUserImage}>
                  <img
                    src={imageUrl || process.env.PUBLIC_URL + "/img/test.png"}
                    alt="제출한 그림"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>
              </div>
              {/* 실제 섬 사진 */}
              <div className={styles.completePageImageBlock}>
                <button
                  type="button"
                  className={styles.completePageImageButton}
                  onClick={() =>
                    setImgModal({
                      open: true,
                      src: islandImgSrc,
                      label: infoTitle,
                    })
                  }
                >
                  매칭된 섬{" "}
                  <FaHandPointer
                    style={{
                      marginLeft: 6,
                      width: 18,
                      height: 18,
                      verticalAlign: "middle",
                    }}
                  />
                </button>
                <div className={styles.completePageIslandImage}>
                  <img
                    src={islandImgSrc}
                    alt="섬 사진"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>
              </div>
            </div>
            {/* 섬 정보 */}
            <div className={styles.completePageIslandInfo}>
              <div className={styles.completePageInfoTitleRow}>
                <div className={styles.completePageInfoTitle}>{infoTitle}</div>
                <button
                  type="button"
                  className={styles.completePageInfoEnlargeBtn}
                  onClick={() => setInfoModal(true)}
                >
                  크게 보기
                </button>
              </div>
              <div className={styles.completePageInfoPlaceholder}>
                {infoContent.split("\n").map((line, i) => (
                  <span key={i}>
                    {line}
                    <br />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CompletePage;

// 제출 대기열 초과 알림 모달
const QueueExceededModal = ({ open, setCurrentPage }) => {
  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "rgba(0,0,0,0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: "2rem 2.5rem 1.5rem 2.5rem",
          boxShadow: "0 2px 18px 0 rgba(37,99,235,0.13)",
          minWidth: 280,
          maxWidth: "90vw",
          textAlign: "center",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            fontSize: "1.1rem",
            fontWeight: 600,
            color: "#2341a0",
            marginBottom: "1.5rem",
          }}
        >
          제출 가능한 대기열이 초과되어
          <br />
          메인 페이지로 돌아갑니다
        </div>
        <button
          style={{
            background: "#2341a0",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "0.6rem 1.5rem",
            fontWeight: 600,
            fontSize: "1rem",
            cursor: "pointer",
            marginTop: "0.5rem",
          }}
          onClick={() => setCurrentPage("main")}
        >
          확인
        </button>
      </div>
    </div>
  );
};
