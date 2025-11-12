import React from "react";

// 네모 네모 네모 삼각형 로딩 애니메이션
const BoxTriangleLoader = () => (
  <svg width="240" height="80" viewBox="0 0 240 80">
    {/* 첫번째 네모 */}
    <rect x="10" y="25" width="50" height="30" rx="10" fill="#e0e7ff">
      <animate
        attributeName="fill"
        values="#6366f1;#e0e7ff;#e0e7ff;#e0e7ff;#6366f1"
        keyTimes="0;0.2;0.4;0.8;1"
        dur="1.6s"
        repeatCount="indefinite"
      />
    </rect>
    {/* 두번째 네모 */}
    <rect x="70" y="25" width="50" height="30" rx="10" fill="#e0e7ff">
      <animate
        attributeName="fill"
        values="#e0e7ff;#6366f1;#e0e7ff;#e0e7ff;#e0e7ff"
        keyTimes="0;0.2;0.4;0.8;1"
        dur="1.6s"
        repeatCount="indefinite"
      />
    </rect>
    {/* 세번째 네모 */}
    <rect x="130" y="25" width="50" height="30" rx="10" fill="#e0e7ff">
      <animate
        attributeName="fill"
        values="#e0e7ff;#e0e7ff;#6366f1;#e0e7ff;#e0e7ff"
        keyTimes="0;0.2;0.4;0.8;1"
        dur="1.6s"
        repeatCount="indefinite"
      />
    </rect>
    {/* 네번째 네모 */}
    <rect x="190" y="25" width="50" height="30" rx="10" fill="#e0e7ff">
      <animate
        attributeName="fill"
        values="#e0e7ff;#e0e7ff;#e0e7ff;#6366f1;#e0e7ff"
        keyTimes="0;0.2;0.4;0.8;1"
        dur="1.6s"
        repeatCount="indefinite"
      />
    </rect>
    {/* 오른쪽이 뾰족한 삼각형, 무게중심 중앙
    <polygon points="190,15 190,65 230,40" fill="#e0e7ff">
      <animate
        attributeName="fill"
        values="#e0e7ff;#e0e7ff;#e0e7ff;#6366f1;#e0e7ff"
        keyTimes="0;0.2;0.4;0.8;1"
        dur="1.6s"
        repeatCount="indefinite"
      />
    </polygon> */}
  </svg>
);

const ProcessingModal = ({ open, message, imageUrl }) => {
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
          borderRadius: 32,
          padding: "4.5rem 4rem 4rem 4rem",
          minWidth: 750,
          textAlign: "center",
          boxShadow: "0 12px 64px rgba(0,0,0,0.20)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 50,
            marginBottom: 48,
          }}
        >
          {/* 왼쪽: 유저 그림 */}
          <div
            style={{
              width: 240,
              height: 240,
              border: "4px solid #e0e7ff",
              borderRadius: 28,
              overflow: "hidden",
              background: "#f3f4f6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="user drawing"
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            ) : (
              <span style={{ color: "#a1a1aa", fontSize: 32 }}>No Image</span>
            )}
          </div>
          {/* 가운데: 네모 네모 네모 삼각형 애니메이션 */}
          <div
            style={{
              width: 220,
              height: 180,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BoxTriangleLoader />
          </div>
          {/* 오른쪽: 빈 프레임/물음표 */}
          <div
            style={{
              width: 240,
              height: 240,
              border: "4px dashed #e0e7ff",
              borderRadius: 28,
              background: "#f9fafb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{ fontSize: 110, color: "#a1a1aa" }}>?</span>
          </div>
        </div>
        <h2
          style={{ fontSize: "2.2rem", fontWeight: "bold", marginBottom: 18 }}
        >
          {message || "미디어아트 생성 중"}
        </h2>
        <p style={{ fontSize: "1.3rem", opacity: 0.8 }}>
          잠시만 기다려주세요...
        </p>
      </div>
    </div>
  );
};

export default ProcessingModal;
