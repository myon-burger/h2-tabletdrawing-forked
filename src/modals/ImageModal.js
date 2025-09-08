import React from "react";
import styles from "../styles/CompletePage.module.css";

const ImageModal = ({ open, onClose, src, label }) => {
  if (!open) return null;
  return (
    <div className={styles.infoModalOverlay} onClick={onClose}>
      <div
        className={styles.infoModal}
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
        onClick={e => e.stopPropagation()}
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
        <button
          className={styles.infoModalCloseBtn}
          onClick={onClose}
        >
          닫기
        </button>
      </div>
    </div>
  );
};

export default ImageModal;
