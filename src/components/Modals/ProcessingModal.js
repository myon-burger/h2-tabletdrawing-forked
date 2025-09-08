import React from "react";

const ProcessingModal = ({ open, message }) => {
  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "rgba(0,0,0,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: 16,
          padding: "2.5rem 2rem 2rem 2rem",
          minWidth: 320,
          textAlign: "center",
          boxShadow: "0 4px 24px rgba(0,0,0,0.15)",
        }}
      >
        <div
          style={{
            animation: "spin 1s linear infinite",
            borderRadius: "9999px",
            height: "5rem",
            width: "5rem",
            borderBottom: "8px solid #6366f1",
            margin: "0 auto 1.5rem auto",
          }}
        ></div>
        <h2
          style={{ fontSize: "1.5rem", fontWeight: "bold", marginBottom: 12 }}
        >
          {message || "미디어아트 생성 중"}
        </h2>
        <p style={{ fontSize: "1.1rem", opacity: 0.8 }}>
          잠시만 기다려주세요...
        </p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
};

export default ProcessingModal;
