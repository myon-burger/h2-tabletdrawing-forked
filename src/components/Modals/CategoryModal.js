import React from "react";

const categories = [
  { label: "예술", value: "art" },
  { label: "자연", value: "nature" },
  { label: "풍류", value: "taste" },
  { label: "문화유산", value: "heritage" },
];

export default function CategoryModal({
  open,
  setCategoryOpen,
  onSubmit,
  setNoticeOpen,
  setNoticeType,
  setNoticeConfirm,
}) {
  if (!open) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <label style={styles.label}>카테고리를 선택하세요</label>
        <div style={styles.grid}>
          {categories.map((cat) => (
            <button
              key={cat.value}
              style={styles.button}
              onClick={() => {
                if (setNoticeType) setNoticeType("submitCheck");
                if (setNoticeOpen) setNoticeOpen(true);
                if (setNoticeConfirm)
                  setNoticeConfirm(() => () => {
                    if (onSubmit) onSubmit(cat.value);
                    setCategoryOpen && setCategoryOpen(false);
                  });
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <button
          style={styles.close}
          onClick={() => {
            setCategoryOpen && setCategoryOpen(false);
          }}
        >
          이전으로
        </button>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    background: "rgba(0,0,0,0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  modal: {
    background: "#fff",
    borderRadius: 16,
    padding: 32,
    minWidth: 340,
    minHeight: 420,
    boxShadow: "0 4px 24px rgba(0,0,0,0.15)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 20,
    fontWeight: 600,
    marginBottom: 24,
  },
  grid: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    marginBottom: 24,
    width: "100%",
    flex: 1,
    height: "260px",
  },
  button: {
    fontSize: 22,
    padding: "20px 0",
    borderRadius: 14,
    border: "2px solid #222",
    background: "#fff",
    color: "#222",
    cursor: "pointer",
    fontWeight: 700,
    boxShadow: "0 4px 24px rgba(0,0,0,0.13)",
    transition:
      "background 0.18s, color 0.18s, border 0.18s, box-shadow 0.18s, transform 0.12s",
    outline: "none",
    letterSpacing: 1,
    width: "80%",
    minWidth: "240px",
    maxWidth: "400px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto",
  },
  close: {
    marginTop: 8,
    background: "none",
    border: "none",
    color: "#888",
    cursor: "pointer",
    fontSize: 16,
  },
};
