// 공통 오버레이 컴포넌트
import React from "react";
import styles from "../styles/ModalPage.module.css";

const ModalPage = ({
  children,
  onClose,
  show,
  background = "rgba(30,41,59,0.25)",
}) => {
  if (!show) return null;
  return (
    <div className={styles.overlay} style={{ background }} onClick={onClose}>
      <div className={styles.modalBox} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
};
export default ModalPage;
