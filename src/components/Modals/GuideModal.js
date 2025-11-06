import React from "react";
import guideContent from "../../data/guideContent";

// 가이드 콘텐츠 직접 정의
// const guideContent = [
//   "캔버스에 자유롭게 그림을 그릴 수 있습니다.",
//   "제출하기 버튼을 누르면 그림이 저장됩니다.",
//   "새로 그리기 버튼으로 캔버스를 초기화할 수 있습니다.",
//   "대기열이 많을 경우 잠시 기다려야 할 수 있습니다.",
//   "영역 안에 그림이 없으면 제출이 불가합니다.",
// ];

const overlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  background: "rgba(0,0,0,0.35)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
};
const boxStyle = {
  background: "#fff",
  borderRadius: 16,
  boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
  padding: "32px 24px 24px 24px",
  minWidth: 260,
  maxWidth: "90vw",
  textAlign: "center",
};
const titleStyle = {
  fontSize: "1.2rem",
  fontWeight: 700,
  marginBottom: 16,
};
const listStyle = {
  textAlign: "left",
  margin: "0 0 24px 0",
  padding: 0,
  listStyle: "disc inside",
  fontSize: "1rem",
  color: "#333",
};
const buttonStyle = {
  background: "#3b82f6",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  padding: "8px 24px",
  fontSize: "1rem",
  cursor: "pointer",
  transition: "background 0.15s, transform 0.12s, filter 0.12s",
  outline: "none",
  WebkitTapHighlightColor: "transparent",
};

export default function GuideModal({ onClose }) {
  // 버튼 active 스타일 적용을 위한 state
  const [active, setActive] = React.useState(false);

  return (
    <div style={overlayStyle}>
      <div style={boxStyle}>
        <h3 style={titleStyle}>사용 가이드</h3>
        <ul style={listStyle}>
          {guideContent.map((item, idx) => (
            <li key={idx} style={{ lineHeight: 2 }}>
              {item}
            </li>
          ))}
        </ul>
        <button
          style={{
            ...buttonStyle,
            ...(active
              ? {
                  transform: "scale(0.97)",
                  filter: "brightness(0.93)",
                }
              : {}),
          }}
          onMouseDown={() => setActive(true)}
          onMouseUp={() => setActive(false)}
          onMouseLeave={() => setActive(false)}
          onTouchStart={() => setActive(true)}
          onTouchEnd={() => setActive(false)}
          onBlur={() => setActive(false)}
          onClick={onClose}
        >
          확인
        </button>
      </div>
    </div>
  );
}
