import React from "react";
import "../../styles/CategoryModal.css";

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
  const [activeIdx, setActiveIdx] = React.useState(-1);

  if (!open) return null;

  return (
    <div className="category-modal-overlay">
      <div className="category-modal">
        <label className="category-modal-label">카테고리를 선택하세요</label>
        <div className="category-modal-grid">
          {categories.map((cat, idx) => (
            <button
              key={cat.value}
              className={`category-modal-button${
                activeIdx === idx ? " active" : ""
              }`}
              onMouseDown={(e) => {
                setActiveIdx(idx);
                e.currentTarget.blur();
              }}
              onMouseUp={() => setActiveIdx(-1)}
              onMouseLeave={() => setActiveIdx(-1)}
              onTouchStart={(e) => {
                setActiveIdx(idx);
                e.currentTarget.blur();
              }}
              onTouchEnd={() => setActiveIdx(-1)}
              onBlur={() => setActiveIdx(-1)}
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
          className="category-modal-close"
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
