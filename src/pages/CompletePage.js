import React, { useState } from "react";
import styles from "../.styles/CompletePage.module.css";
import islandInfo from "../.data/islandInfo";
import { useDispatch } from "react-redux";
import { setCurrentPage } from "../store/slices/appSlice";
import SaveModal from "../components/SaveModal";

const CompletePage = ({ imageUrl, islandNo }) => {
  const dispatch = useDispatch();
  const [showSaveModal, setShowSaveModal] = useState(false);

  const handleExit = () => window.location.reload();

  const handleStartOver = () => {
    dispatch(setCurrentPage("drawing"));
  };

  const handleSave = () => {
    setShowSaveModal(true);
  };

  const islandTitle = islandInfo[islandNo]?.title || "";
  const islandContent = islandInfo[islandNo]?.content || "";

  const islandImgFile = String(islandNo).padStart(3, "0") + ".png";
  const islandImgSrc = process.env.PUBLIC_URL + `/islandImg/${islandImgFile}`;

  return (
    <div className={styles.backgroundLayer}>
      <div className={styles.contentLayer}>
        {/* 1. 아이콘 + 타이틀 */}
        <div className={styles.headerSection}>
          <div className={styles.icon}>🎨</div>
          <h2 className={styles.title}>미디어아트 생성 완료</h2>
        </div>

        {/* 2. 멘트, 섬 이름, 설명 */}
        <div className={styles.infoSection}>
          <p className={styles.message}>당신만의 미디어아트가 완성되었습니다</p>
          <div className={styles.islandName}>{islandTitle}</div>
          <div className={styles.islandDescription}>
            {islandContent.split("\n").map((line, i) => (
              <span key={i}>
                {line}
                <br />
              </span>
            ))}
          </div>
        </div>

        {/* 3. 사진 3개 (수평 배치) */}
        <div className={styles.imageSection}>
          <div className={styles.imageBlock}>
            <div className={styles.imageLabel}>제출한 그림</div>
            <div className={styles.imageContainer}>
              <img
                src={imageUrl || process.env.PUBLIC_URL + "/img/test.png"}
                alt="제출한 그림"
              />
            </div>
          </div>

          <div className={styles.imageBlock}>
            <div className={styles.imageLabel}>매칭된 섬</div>
            <div className={styles.imageContainer}>
              <img src={islandImgSrc} alt="섬 사진" />
            </div>
          </div>

          <div className={styles.imageBlock}>
            <div className={styles.imageLabel}>생성된 미디어아트</div>
            <div className={styles.imageContainer}>
              <img
                src={imageUrl || process.env.PUBLIC_URL + "/img/test.png"}
                alt="생성된 미디어아트"
              />
            </div>
          </div>
        </div>

        {/* 4. 버튼 3개 */}
        <div className={styles.buttonSection}>
          <button onClick={handleExit} className={styles.btn}>
            종료
          </button>
          <button onClick={handleSave} className={styles.btn}>
            저장 하기
          </button>
          <button onClick={handleStartOver} className={styles.btn}>
            다시 그리기
          </button>
        </div>
      </div>

      {showSaveModal && (
        <SaveModal
          onClose={() => setShowSaveModal(false)}
          imageUrl={imageUrl || process.env.PUBLIC_URL + "/img/test.png"}
          qrImageUrl={process.env.PUBLIC_URL + "/img/qr-code.png"}
        />
      )}
    </div>
  );
};

export default CompletePage;
