import React, { useState, useEffect, useRef } from "react";
import { Tldraw, useEditor, track, Box } from "@tldraw/tldraw";
import { Flag, HelpCircle, Home } from "lucide-react";
import guideContent from "../guideContent";
import { ref, uploadBytes } from "firebase/storage";
import { storage } from "../firebase";
import SubmitDisabledModal from "./SubmitDisabledModal";
import "tldraw/tldraw.css";
import styles from "../styles/DrawingPage.module.css";

// 테스트/실제 모드 설정

const isTest = true;

// 캔버스 크기 설정 (16:9 비율 권장)
export const DEFAULT_CANVAS_WIDTH = 1280;
export const DEFAULT_CANVAS_HEIGHT = 720;
export const SQUARE_SIZE = 500; // BoundDisplay, 캡쳐 영역

// 동작 부분 분리
async function handleExport(editor, onSubmit) {
  const cameraOptions = editor.getCameraOptions();
  const box = cameraOptions?.constraints?.bounds || { x: 0, y: 0 };
  const shapeIds = editor.getCurrentPageShapeIds();
  if (shapeIds.size === 0) {
    alert("그림을 그려주세요!!");
    return;
  }
  // 캡쳐 영역도 정사각형
  const { blob } = await editor.toImage([...shapeIds], {
    format: "png",
    background: false,
    bounds: new Box(box.x + 32, box.y + 32, SQUARE_SIZE - 64, SQUARE_SIZE - 64),
    pixelRatio: 1,
  });

  if (isTest) {
    // 테스트 모드: 다운로드
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "drawing.png";
    link.click();
    URL.revokeObjectURL(link.href);
  } else {
    // 실제 모드: Firebase Storage 업로드
    const storageRef = ref(storage, `drawings/drawing_${Date.now()}.png`);
    try {
      await uploadBytes(storageRef, blob);
    } catch (err) {
      console.error(err);
      alert(`업로드 중 오류가 발생했습니다: ${err.message}`);
    }
  }
  if (onSubmit) onSubmit();
}

function ExportCanvasButton({ onSubmit, isSubmitDisabled, onDisabledClick }) {
  const editor = useEditor();

  return (
    <div className={styles.buttonGroup}>
      <button
        className={styles.newDrawButton}
        onClick={() => {
          editor.deleteShapes(Array.from(editor.getCurrentPageShapeIds()));
        }}
      >
        새로 그리기
      </button>
      <button
        className={styles.submitButton}
        onClick={() => {
          if (isSubmitDisabled) {
            onDisabledClick();
          } else {
            handleExport(editor, onSubmit);
          }
        }}
        style={
          isSubmitDisabled
            ? {
                // cursor: "not-allowed",
                background: "linear-gradient(90deg, #d77a61 0%, #d95d77 100%)", // 🔴 차분한 붉은-핑크 계열
                color: "#fff",
                border: "none",
              }
            : {}
        }
        onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.97)")}
        onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        제출하기
      </button>
    </div>
  );
}

const BoundsDisplay = track(() => {
  const editor = useEditor();
  const cameraOptions = editor.getCameraOptions();

  if (!cameraOptions.constraints) return null;

  const {
    constraints: {
      bounds: { x, y },
    },
  } = cameraOptions;

  // BoundDisplay는 정사각형
  return (
    <div
      className={styles.boundsDisplay}
      style={{ top: y, left: x, width: SQUARE_SIZE, height: SQUARE_SIZE }}
    />
  );
});

const DrawingPage = ({
  setCurrentPage,
  showGuide,
  setShowGuide,
  brushSize,
  setBrushSize,
  resetTimeout,
  isSubmitDisabled,
  showSubmitModal,
  setShowSubmitModal,
  handleSubmit,
}) => {
  // const [showComplete, setShowComplete] = useState(false);
  // 페이지 이동은 window.location 사용
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const [menuHeight, setMenuHeight] = useState(0);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
      if (menuRef.current) {
        setMenuHeight(menuRef.current.offsetHeight);
      }
    };
    window.addEventListener("resize", handleResize);
    if (menuRef.current) {
      setMenuHeight(menuRef.current.offsetHeight);
    }
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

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
        isSubmitDisabled={isSubmitDisabled}
        onDisabledClick={() => setShowSubmitModal(true)}
      />
    ),
  };

  // 캔버스 크기: 상단에서 설정
  const canvasWidth = DEFAULT_CANVAS_WIDTH;
  const canvasHeight = DEFAULT_CANVAS_HEIGHT;

  return (
    <div className={styles.drawingPage}>
      <div ref={menuRef} className={styles.menuBar}>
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
      </div>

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
                y: (canvasHeight - SQUARE_SIZE) / 2 - 60, // 60px 위로 이동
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
            editor.setCurrentTool("draw");
          }}
          overrides={{
            tools: (_editor, tools) => {
              delete tools.text;
              delete tools.note;
              delete tools.arrow;
              delete tools.label;
              delete tools.frame;
              delete tools.highlight;
              delete tools.laser;
              delete tools.asset;
              delete tools.embed;
              delete tools["arrow-down"];
              delete tools["arrow-left"];
              delete tools["arrow-right"];
              delete tools["arrow-up"];
              delete tools["check-box"];
              delete tools.cloud;
              delete tools.diamond;
              delete tools.ellipse;
              delete tools.heart;
              delete tools.hexagon;
              delete tools.octagon;
              delete tools.oval;
              delete tools.pentagon;
              delete tools.rectangle;
              delete tools.rhombus;
              delete tools["rhombus-2"];
              delete tools.star;
              delete tools.trapezoid;
              delete tools.triangle;
              delete tools["x-box"];
              return tools;
            },
          }}
          components={components}
        />
      </div>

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
      {showSubmitModal && (
        <SubmitDisabledModal onClose={() => setShowSubmitModal(false)} />
      )}
    </div>
  );
};

export default DrawingPage;
