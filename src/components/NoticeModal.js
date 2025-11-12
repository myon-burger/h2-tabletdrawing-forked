import React, { useEffect, useState } from "react";
import { noticeManager } from "../utils/NoticeManager";

const style = {
  backdrop: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    background: "rgba(0,0,0,0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2000,
  },
  modal: {
    background: "#fff",
    padding: "36px 40px 28px 40px",
    borderRadius: "16px",
    minWidth: "400px",
    boxShadow: "0 4px 32px rgba(0,0,0,0.18)",
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
  },
  title: {
    fontSize: "2.1rem",
    fontWeight: 700,
    marginBottom: "10px",
    color: "#222",
    textAlign: "left",
    marginTop: 0,
  },
  message: {
    fontSize: "1.18rem",
    marginBottom: "32px",
    color: "#444",
    textAlign: "left",
  },
  actions: {
    marginTop: "0",
    display: "flex",
    justifyContent: "flex-end",
    gap: "8px",
  },
  button: {
    minWidth: "88px",
    padding: "10px 0",
    fontSize: "1rem",
    fontWeight: 600,
    borderRadius: "7px",
    border: "none",
    cursor: "pointer",
    transition: "background 0.2s, color 0.2s",
  },
  buttonSecondary: {
    background: "#f0f0f0",
    color: "#333",
  },
  buttonInfo: {
    background: "#1976d2",
    color: "#fff",
  },
  buttonWarning: {
    background: "#ff9800",
    color: "#fff",
  },
};

export default function NoticeModal() {
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const unsubscribe = noticeManager.subscribe((notice) => {
      setNotice(notice);
    });
    return unsubscribe;
  }, []);

  if (!notice) return null;

  const { type, message } = notice;
  const isWarning = type === "warning";
  const titleText = isWarning ? "⚠️ 경고" : "ℹ️ 확인해주세요";

  const handleConfirm = () => {
    noticeManager.confirm();
    setNotice(null);
  };

  const handleClose = () => {
    noticeManager.close();
    setNotice(null);
  };

  const primaryButtonStyle = isWarning
    ? { ...style.button, ...style.buttonWarning }
    : { ...style.button, ...style.buttonInfo };

  return (
    <div style={style.backdrop} onClick={isWarning ? handleClose : undefined}>
      <div style={style.modal} onClick={(e) => e.stopPropagation()}>
        <h2 style={style.title}>{titleText}</h2>
        <p style={style.message}>{message}</p>
        <div style={style.actions}>
          {isWarning ? (
            <button onClick={handleClose} style={primaryButtonStyle}>
              확인
            </button>
          ) : (
            <>
              <button
                onClick={handleClose}
                style={{ ...style.button, ...style.buttonSecondary }}
              >
                아니오
              </button>
              <button onClick={handleConfirm} style={primaryButtonStyle}>
                네
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
