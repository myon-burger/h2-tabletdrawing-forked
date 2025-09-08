import React from "react";
import ModalPage from "../../pages/ModalPage";
import { RotateCcw } from "lucide-react";

const CompleteModal = ({ setCurrentPage, show }) => {
  const handleStartOver = () => setCurrentPage("drawing");
  const handleExit = () => setCurrentPage("main");

  return (
    <ModalPage show={show}>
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
              background: "#4f8cff",
              color: "#fff",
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
              color: "#4f8cff",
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
    </ModalPage>
  );
};

export default CompleteModal;
