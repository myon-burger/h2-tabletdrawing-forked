// 외부 라이브러리
// import React, { useState, useEffect, useRef } from "react";
import React, { useState } from "react";
import { Tldraw } from "@tldraw/tldraw";
import { Home, HelpCircle } from "lucide-react";
import "tldraw/tldraw.css";

// 내부 파일
import guideContent from "../guideContent";
// import SubmitDisabledModal from "../modals/SubmitDisabledModal";
import styles from "../styles/DrawingPage.module.css";
import {
  ExportCanvasButton,
  BoundsDisplay,
  SQUARE_SIZE,
} from "../components/DrawingComps";
import QueueInfo from "../components/QueueInfo";

export const DEFAULT_CANVAS_WIDTH = 1280;
export const DEFAULT_CANVAS_HEIGHT = 720;

/**
 * 드로잉 페이지 메인 컴포넌트
 */
const DrawingPage = ({
  setCurrentPage,
  showGuide,
  setShowGuide,
  // brushSize,
  // setBrushSize,
  // resetTimeout,
  // isSubmitDisabled,
  // showSubmitModal,
  // setShowSubmitModal,
  handleSubmit,
  queueCount,
  queueTime,
}) => {
  const [editorInstance, setEditorInstance] = useState(null);
  // 윈도우/메뉴 크기 상태 관리

  // const [windowSize, setWindowSize] = useState({
  //   width: window.innerWidth,
  //   height: window.innerHeight,
  // });
  // const [menuHeight, setMenuHeight] = useState(0);
  // const menuRef = useRef(null);

  // // 윈도우 리사이즈 핸들러
  // useEffect(() => {
  //   const handleResize = () => {
  //     setWindowSize({
  //       width: window.innerWidth,
  //       height: window.innerHeight,
  //     });
  //     if (menuRef.current) {
  //       setMenuHeight(menuRef.current.offsetHeight);
  //     }
  //   };
  //   window.addEventListener("resize", handleResize);
  //   if (menuRef.current) {
  //     setMenuHeight(menuRef.current.offsetHeight);
  //   }
  //   return () => {
  //     window.removeEventListener("resize", handleResize);
  //   };
  // }, []);

  // tldraw 커스텀 컴포넌트 설정
  const components = {
    ActionsMenu: null,
    HelpMenu: null,
    MainMenu: null,
    PageMenu: null,
    QuickActions: null,
    OnTheCanvas: BoundsDisplay,
    SharePanel: (props) => (
      <ExportCanvasButton
        {...props}
        onSubmit={handleSubmit}
        // isSubmitDisabled={isSubmitDisabled}
        // onDisabledClick={() => setShowSubmitModal(true)}
      />
    ),
  };

  // 캔버스 크기
  const canvasWidth = DEFAULT_CANVAS_WIDTH;
  const canvasHeight = DEFAULT_CANVAS_HEIGHT;

  return (
    <div className={styles.drawingPage}>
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
                w: SQUARE_SIZE,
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
            zoomSteps: [0.8, 1, 3],
          }}
          forceMobile
          onMount={(editor) => {
            setEditorInstance(editor);
            editor.setCurrentTool("draw");
          }}
          overrides={{
            tools: (_editor, tools) => {
              // 불필요한 도구 제거
              [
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
      {/* 가이드 오버레이 */}
      {showGuide && (
        <div
          className={styles.guideOverlay}
          onClick={() => setShowGuide(false)}
        >
          <div className={styles.guideBox} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.guideTitle}>사용 가이드</h3>
            <ul className={styles.guideList}>
              {guideContent.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
            <button
              onClick={() => setShowGuide(false)}
              className={styles.guideConfirmButton}
            >
              확인
            </button>
          </div>
        </div>
      )}
      {/* {showSubmitModal && (
        <SubmitDisabledModal onClose={() => setShowSubmitModal(false)} />
      )} */}
    </div>
  );
};

export default DrawingPage;
