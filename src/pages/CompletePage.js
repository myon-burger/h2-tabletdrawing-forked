import React from "react";
import { RotateCcw } from "lucide-react";

const CompletePage = ({ setCurrentPage }) => {
  const handleStartOver = () => setCurrentPage("drawing");
  const handleExit = () => setCurrentPage("main");

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #34d399, #3b82f6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: "6rem", marginBottom: "2rem" }}>🎨</div>
        <h2
          style={{
            fontSize: "2.5rem",
            fontWeight: "bold",
            marginBottom: "2rem",
          }}
        >
          생성 완료!
        </h2>
        <p style={{ fontSize: "1.25rem", marginBottom: "3rem", opacity: 0.9 }}>
          당신만의 미디어아트가 완성되었습니다
        </p>
        <div
          style={{ display: "flex", gap: "1.5rem", justifyContent: "center" }}
        >
          <button
            onClick={handleStartOver}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              background: "white",
              color: "#34d399",
              padding: "1rem 2rem",
              borderRadius: "9999px",
              fontSize: "1.25rem",
              fontWeight: "bold",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
              cursor: "pointer",
              border: "none",
              transition: "all 0.2s",
            }}
          >
            <RotateCcw style={{ width: "1.5rem", height: "1.5rem" }} />
            다시 하기
          </button>
          <button
            onClick={handleExit}
            style={{
              background: "rgba(0,0,0,0.2)",
              color: "white",
              padding: "1rem 2rem",
              borderRadius: "9999px",
              fontSize: "1.25rem",
              fontWeight: "bold",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
              cursor: "pointer",
              border: "none",
              transition: "all 0.2s",
            }}
          >
            종료
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompletePage;
