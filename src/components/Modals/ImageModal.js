import React from "react";
import styles from "../../styles/CompletePage.module.css";

const isIslandImg = (src) => {
  // public/islandImg 폴더의 이미지는 src에 "/islandImg/"가 포함됨
  if (!src) return false;
  try {
    const url = new URL(src, window.location.origin);
    return url.pathname.startsWith("/islandImg/");
  } catch {
    // src가 상대경로일 경우
    return src.startsWith("/islandImg/");
  }
};

const ImageModal = ({ open, onClose, src, label, setInfoModal }) => {
  if (!open) return null;
  return (
    <div className={styles.infoModalOverlay} onClick={onClose}>
      <div
        className={styles.imgInfoModal}
        style={{
          maxWidth: 600,
          width: "90vw",
          padding: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {label === "제출한 그림" ? (
          <div
            style={{
              borderRadius: 18,
              padding: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src={src}
              alt={label || ""}
              style={{
                maxWidth: "100%",
                maxHeight: "70vh",
                borderRadius: 18,
                margin: "2.5rem 0 1.2rem 0",
                boxShadow: "0 2px 18px 0 rgba(37,99,235,0.13)",
                background: "#fff",
              }}
            />
          </div>
        ) : (
          <img
            src={src}
            alt={label || ""}
            style={{
              maxWidth: "100%",
              maxHeight: "70vh",
              borderRadius: 18,
              margin: "2.5rem 0 1.2rem 0",
              boxShadow: "0 2px 18px 0 rgba(37,99,235,0.13)",
            }}
          />
        )}
        <div
          style={{
            fontWeight: 700,
            fontSize: "1.15rem",
            color: "#2341a0",
            marginBottom: "1.5rem",
            textAlign: "center",
          }}
        >
          {label}
        </div>
        {/* 정보 보기 버튼: src가 /islandImg/ 폴더의 이미지일 때만 표시 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
            gap: "0.5rem",
            marginTop: "0.5rem",
          }}
        >
          {isIslandImg(src) ? (
            <>
              <button
                className={styles.infoModalInfoBtn}
                onClick={() => setInfoModal(true)}
                style={{ alignSelf: "flex-start" }}
              >
                정보 보기
              </button>
              <div style={{ flex: 1 }} />
              <button
                className={styles.infoModalCloseBtn}
                onClick={onClose}
                style={{ alignSelf: "flex-end" }}
              >
                닫기
              </button>
            </>
          ) : (
            <>
              <div />
              <button
                className={styles.infoModalCloseBtn}
                onClick={onClose}
                style={{ marginLeft: "auto", alignSelf: "flex-end" }}
              >
                닫기
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageModal;
