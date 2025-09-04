import React, { useEffect } from "react";
import ModalPage from "../pages/ModalPage";

const ProcessingModal = ({ setCurrentPage, show }) => {
  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => {
      setCurrentPage("complete");
    }, 3000);
    return () => clearTimeout(timer);
  }, [setCurrentPage, show]);

  return (
    <ModalPage show={show}>
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            animation: "spin 1s linear infinite",
            borderRadius: "9999px",
            height: "8rem",
            width: "8rem",
            borderBottom: "8px solid #4f8cff",
            margin: "0 auto 2rem auto",
          }}
        ></div>
        <h2
          style={{
            fontSize: "2.5rem",
            fontWeight: "bold",
            marginBottom: "1rem",
          }}
        >
          미디어아트 생성 중
        </h2>
        <p style={{ fontSize: "1.25rem", opacity: 0.8 }}>
          잠시만 기다려주세요...
        </p>
      </div>
      <style>
        {`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}
      </style>
    </ModalPage>
  );
};

export default ProcessingModal;
