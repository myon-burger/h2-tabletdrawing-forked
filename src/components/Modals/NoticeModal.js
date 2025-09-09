import React from "react";

const NOTICE_CONTENTS = {
  submitCheck: {
    title: "확인해주세요",
    message: "제출하면 다시 수정할 수 없습니다. 제출할까요?",
  },
  deleteConfirm: {
    title: "확인해주세요",
    message: "그림이 모두 지워집니다. 정말로 새로 그리시나요?",
  },
  // 필요에 따라 추가
};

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
    position: "relative",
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
    minWidth: "72px",
    padding: "8px 0",
    fontSize: "1rem",
    fontWeight: 600,
    borderRadius: "7px",
    border: "none",
    background: "#f0f0f0",
    color: "#333",
    cursor: "pointer",
    transition: "background 0.2s, color 0.2s",
  },
  buttonPrimary: {
    background: "#1976d2",
    color: "#fff",
  },
};

function NoticeModal({ open, type, onClose, onConfirm, editorInstance }) {
  if (!open || !NOTICE_CONTENTS[type]) return null;

  const { title, message } = NOTICE_CONTENTS[type];

  const handleConfirmClick = () => {
    const result = onConfirm(editorInstance);
    // onConfirm이 false를 반환하면 닫지 않음, 그 외에는 닫음
    if (result !== false) {
      onClose();
    }
  };

  return (
    <div style={style.backdrop}>
      <div style={style.modal}>
        <h2 style={style.title}>{title}</h2>
        <p style={style.message}>{message}</p>
        <div style={style.actions}>
          <button onClick={onClose} style={style.button}>
            아니오
          </button>
          <button
            onClick={handleConfirmClick}
            style={{ ...style.button, ...style.buttonPrimary }}
          >
            네
          </button>
        </div>
      </div>
    </div>
  );
}

export default NoticeModal;
