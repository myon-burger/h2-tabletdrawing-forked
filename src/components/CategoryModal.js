import React from "react";
import { noticeManager } from "../utils/NoticeManager";
import commonStyles from "../.styles/Modals/_CommonModal.module.css";
import styles from "../.styles/Modals/CategoryModal.module.css";

const categories = [
  { label: "예술", value: "art", image: "/img/test.png" },
  { label: "자연", value: "nature", image: "/img/test.png" },
  { label: "풍류", value: "taste", image: "/img/test.png" },
  { label: "문화유산", value: "heritage", image: "/img/test.png" },
];

export default function CategoryModal({ onSubmit, onClose }) {
  return (
    <div className={commonStyles.modalOverlay}>
      <div className={commonStyles.modalBox} style={{ textAlign: "center" }}>
        <label className={commonStyles.modalTitle}>카테고리를 선택하세요</label>
        <div className={styles.grid}>
          {categories.map((cat) => (
            <button
              key={cat.value}
              className={styles.categoryButton}
              style={{ backgroundImage: `url(${cat.image})` }}
              onClick={() => {
                noticeManager.showInfo("제출하시겠습니까?", () => {
                  if (onSubmit) onSubmit(cat.value);
                });
              }}
            >
              <span className={styles.categoryLabel}>{cat.label}</span>
            </button>
          ))}
        </div>
        <button
          className={`${commonStyles.buttonGray} ${commonStyles.button}`}
          onClick={() => {
            if (onClose) onClose();
          }}
        >
          이전으로
        </button>
      </div>
    </div>
  );
}
