import React, { useState, useEffect } from "react";
import styles from "../.styles/CompletePage.module.css";
import islandInfo from "../.data/islandInfo";
import { useDispatch, useSelector } from "react-redux";
import { setCurrentPage } from "../store/slices/appSlice";
// import { resetToMain, setCurrentPage } from "../store/slices/appSlice";
import SaveModal from "../components/SaveModal";
import axios from "axios";
import { noticeManager } from "../utils/NoticeManager";

const CompletePage = ({ imageUrl, islandNo }) => {
  const dispatch = useDispatch();
  const generatedImageUrl = useSelector((state) => state.app.generatedImageUrl); // Redux에서 가져오기
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState("");

  useEffect(() => {
    const fetchQrCode = async () => {
      try {
        // 서버에서 QR코드 이미지를 받아옴 (PNG 바이너리)
        const response = await axios.get(
          "https://generateqr-zrk25fh7ra-uw.a.run.app",
          {
            responseType: "blob", // 'arraybuffer' 대신 'blob'으로 변경
            headers: {
              "x-api-key": "hh22ccttllaabb", // 여기에 키 추가
            },
          }
        );
        // blob으로 URL 생성
        const imageUrl = URL.createObjectURL(response.data);
        setQrCodeDataUrl(imageUrl);
      } catch (error) {
        console.error("QR 코드 이미지 요청 실패:", error);
      }
    };

    fetchQrCode();
  }, []);

  // const handleExit = () => {
  //   noticeManager.showInfo(
  //     "진행 중인 내용이 사라질 수 있습니다. 종료할까요?",
  //     () => dispatch(resetToMain()),
  //     "종료 안내"
  //   );
  // };

  const handleStartOver = () => {
    noticeManager.showInfo(
      "진행 중인 내용이 사라질 수 있습니다",
      () => dispatch(setCurrentPage("drawing")),
      "다시 하기"
    );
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
          <div className={styles.icon}>
            <img
              src={process.env.PUBLIC_URL + "/icons/5.Complete-b.png"}
              alt="완료 아이콘"
            />
          </div>
          <h2 className={styles.title}>미디어아트 생성 완료!</h2>
        </div>

        {/* 2. 멘트, 섬 이름, 설명 */}
        <div className={styles.infoSection}>
          <p className={styles.message}>나와 매칭된 여수섬은?</p>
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
          <div
            className={styles.imageBlock}
            style={{
              backgroundImage: `url(${
                imageUrl || process.env.PUBLIC_URL + "/img/test.png"
              })`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className={styles.imageLabel}>내가 그린 그림</div>
          </div>

          <div
            className={styles.imageBlock}
            style={{
              backgroundImage: `url(${islandImgSrc})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className={styles.imageLabel}>매칭된 섬 사진</div>
          </div>

          <div
            className={styles.imageBlock}
            style={{
              backgroundImage: `url(${
                generatedImageUrl || process.env.PUBLIC_URL + "/img/test.png"
              })`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className={styles.imageLabel}>생성된 미디어아트</div>
          </div>
        </div>

        {/* 4. 버튼 3개 */}
        <div className={styles.buttonSection}>
          {/* <button onClick={handleExit} className={styles.btn}>
            종료
          </button> */}
          <button onClick={handleSave} className={styles.btn}>
            저장 하기
          </button>
          <button onClick={handleStartOver} className={styles.btn2}>
            다시 하기
          </button>
        </div>
      </div>

      {showSaveModal && (
        <SaveModal
          onClose={() => setShowSaveModal(false)}
          imageUrl={
            generatedImageUrl || process.env.PUBLIC_URL + "/img/test.png"
          }
          qrImageUrl={qrCodeDataUrl}
        />
      )}
    </div>
  );
};

export default CompletePage;
