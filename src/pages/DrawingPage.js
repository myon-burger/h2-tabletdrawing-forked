// 외부 라이브러리
// import React, { useState, useEffect, useRef } from "react";
import React, { useState } from "react";
import { Tldraw } from "@tldraw/tldraw";
import { Home, HelpCircle } from "lucide-react";
import "tldraw/tldraw.css";

// 내부 파일
// import SubmitDisabledModal from "../modals/SubmitDisabledModal";
import styles from "../styles/DrawingPage.module.css";
import { CanvasActionButton, BoundsDisplay } from "../components/DrawingComps";
import QueueInfo from "../components/QueueInfo";
import GuideModal from "../components/Modals/GuideModal";
import ProcessingModal from "../components/Modals/ProcessingModal";
import WarningModal from "../components/Modals/WarningModal";
import CategoryModal from "../components/Modals/CategoryModal";
import { handleSubmit } from "../utils/drawingUtils";
import NoticeModal from "../components/Modals/NoticeModal";

// 상수 관련
import {
  DEFAULT_CANVAS_WIDTH,
  DEFAULT_CANVAS_HEIGHT,
  SQUARE_SIZE,
} from "../data/constants";

/**
 * 드로잉 페이지 메인 컴포넌트
 */
const DrawingPage = ({
  setCurrentPage,
  submitImageUrl,
  setSubmitImageUrl,
  queueCount,
  queueTime,
  setIslandNo,
}) => {
  const [editorInstance, setEditorInstance] = useState(null);
  const [warningMessage, setWarningMessage] = useState();
  const [processingOpen, setProcessingOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [drawingData, setDrawingData] = useState(undefined);
  // NoticeModal 관련 상태
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [noticeType, setNoticeType] = useState("");
  const [noticeConfirm, setNoticeConfirm] = useState(() => {});

  // handleSubmit을 실행하는 함수
  const onSubmit = async (selectedCategory) => {
    if (!editorInstance) {
      console.warn("[onSubmit] editorInstance가 없습니다.");
      return;
    }
    if (!drawingData) {
      console.warn("[onSubmit] drawingData가 없습니다.");
      return;
    }
    try {
      await handleSubmit(
        drawingData,
        setProcessingOpen,
        setSubmitImageUrl,
        setIslandNo,
        selectedCategory,
        setCurrentPage,
        editorInstance
      );
    } catch (error) {
      console.log(error.message || "제출 중 오류가 발생했습니다.");
    }
  };

  const components = {
    ActionsMenu: null,
    HelpMenu: null,
    MainMenu: null,
    PageMenu: null,
    QuickActions: null,
    OnTheCanvas: BoundsDisplay,
    SharePanel: () => (
      <CanvasActionButton
        // setCurrentPage={setCurrentPage}
        // setProcessingOpen={setProcessingOpen}
        setWarningMessage={setWarningMessage}
        isSubmitDisabled={!!warningMessage}
        // setSubmitImageUrl={setSubmitImageUrl}
        // setIslandNo={setIslandNo}
        // category={category}
        setCategoryOpen={setCategoryOpen}
        setDrawingData={setDrawingData}
        setNoticeOpen={setNoticeOpen}
        setNoticeType={setNoticeType}
        setNoticeConfirm={setNoticeConfirm}
      />
    ),
  };

  // 캔버스 크기
  const canvasWidth = DEFAULT_CANVAS_WIDTH;
  const canvasHeight = DEFAULT_CANVAS_HEIGHT;

  return (
    <div className={styles.drawingPage}>
      <NoticeModal
        open={noticeOpen}
        type={noticeType}
        onClose={() => setNoticeOpen(false)}
        onConfirm={noticeConfirm}
        editorInstance={editorInstance}
      />
      <CategoryModal
        open={categoryOpen}
        setCategoryOpen={setCategoryOpen}
        onSubmit={onSubmit}
        setNoticeOpen={setNoticeOpen}
        setNoticeType={setNoticeType}
        setNoticeConfirm={setNoticeConfirm}
      />
      <ProcessingModal open={processingOpen} imageUrl={submitImageUrl} />
      {/* 경고 메세지 */}
      {warningMessage && (
        <WarningModal
          message={warningMessage}
          onClose={() => setWarningMessage(undefined)}
        />
      )}
      {/* 가이드 모달 */}
      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}
      {/* 상단 메뉴바 */}
      <div className={styles.menuBar}>
        <div className={styles.menuTitle}>
          <h2 className={styles.titleText}>드로잉 캔버스</h2>
          <div className={styles.guidePanel}>
            <button
              onClick={() => setCurrentPage("main")}
              className={styles.homeButton}
              aria-label="Home"
            >
              <Home className={styles.homeIconOnly} />
              <span className={styles.homeLabel}>Home</span>
            </button>
            <button
              onClick={() => setShowGuide(true)}
              className={styles.guideGuideButton}
              aria-label="사용 가이드"
            >
              <HelpCircle className={styles.guideIconOnly} />
              <span className={styles.guideLabel}>사용 가이드</span>
            </button>
          </div>
        </div>
        {/* 큐 정보 표시 */}
        <QueueInfo queueCount={queueCount} queueTime={queueTime} />
      </div>

      {/* 드로잉 캔버스 영역 */}
      <div
        className={styles.canvasArea}
        style={{
          width: canvasWidth,
          height: canvasHeight,
          margin: "0 auto",
          position: "relative",
        }}
      >
        <Tldraw
          cameraOptions={{
            constraints: {
              bounds: {
                x: (canvasWidth - SQUARE_SIZE) / 2,
                y: (canvasHeight - SQUARE_SIZE) / 2 - 60,
                w: SQUARE_SIZE + 360,
                h: SQUARE_SIZE,
              },
              behavior: { x: "inside", y: "inside" },
              padding: { x: 100, y: 100 },
              origin: { x: 0.5, y: 0.5 },
              initialZoom: "fit-max",
              baseZoom: "fit-max",
            },
            isLocked: false,
            wheelBehavior: "pan",
            panSpeed: 1,
            zoomSpeed: 1,
            zoomSteps: [0.8, 1, 3.4],
          }}
          forceMobile
          onMount={(editor) => {
            setEditorInstance(editor);
            editor.setCurrentTool("draw");
            editor.getInitialMetaForShape = (shape) => {
              return {
                ...shape.meta,
                createdAt: Date.now(),
              };
            };
          }}
          overrides={{
            tools: (_editor, tools) => {
              // 불필요한 도구 제거
              [
                "line",
                "text",
                "note",
                "arrow",
                "label",
                "frame",
                "highlight",
                "laser",
                "asset",
                "embed",
                "arrow-down",
                "arrow-left",
                "arrow-right",
                "arrow-up",
                "check-box",
                "cloud",
                "diamond",
                "ellipse",
                "heart",
                "hexagon",
                "octagon",
                "oval",
                "pentagon",
                "rectangle",
                "rhombus",
                "rhombus-2",
                "star",
                "trapezoid",
                "triangle",
                "x-box",
              ].forEach((tool) => delete tools[tool]);
              return tools;
            },
          }}
          components={components}
        />
      </div>
    </div>
  );
};

export default DrawingPage;
