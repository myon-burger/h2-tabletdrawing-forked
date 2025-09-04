// 외부 라이브러리
import React, { useState, useEffect, useRef } from "react";
import { Tldraw, useEditor, track, Box } from "@tldraw/tldraw";
import { Home, HelpCircle } from "lucide-react";
import { ref, uploadBytes } from "firebase/storage";
import "tldraw/tldraw.css";

// 내부 파일
import guideContent from "../guideContent";
import { storage } from "../firebase";
import SubmitDisabledModal from "../modals/SubmitDisabledModal";
import styles from "../styles/DrawingPage.module.css";

// 테스트/실제 모드 설정
const isTest = false;

// 캔버스 및 캡처 영역 크기 상수
export const DEFAULT_CANVAS_WIDTH = 1280;
export const DEFAULT_CANVAS_HEIGHT = 720;
export const SQUARE_SIZE = 500;

/**
 * 그림을 PNG로 내보내거나 Firebase에 업로드하는 함수
 * @param {object} editor - tldraw 에디터 인스턴스
 * @param {function} onSubmit - 제출 후 실행 콜백
 */
async function handleExport(editor, onSubmit) {
  const cameraOptions = editor.getCameraOptions();
  const box = cameraOptions?.constraints?.bounds || { x: 0, y: 0 };
  const shapeIds = editor.getCurrentPageShapeIds();
  if (shapeIds.size === 0) {
    alert("그림을 그려주세요!!");
    return;
  }
  // 캡처 영역 지정
  const { blob } = await editor.toImage([...shapeIds], {
    format: "png",
    background: false,
    bounds: new Box(box.x + 32, box.y + 32, SQUARE_SIZE - 64, SQUARE_SIZE - 64),
    pixelRatio: 1,
  });

  // 픽셀 검사 추가
  const img = new Image();
  img.src = URL.createObjectURL(blob);
  await new Promise((resolve) => {
    img.onload = resolve;
  });

  const canvas = document.createElement("canvas");
  canvas.width = SQUARE_SIZE;
  canvas.height = SQUARE_SIZE;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let hasDrawing = false;
  for (let i = 3; i < imageData.length; i += 4) {
    if (imageData[i] > 0) {
      hasDrawing = true;
      break;
    }
  }
  URL.revokeObjectURL(img.src);

  if (!hasDrawing) {
    alert("영역 안에 그려주세요!!");
    return;
  }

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

/**
 * 캔버스 제출/초기화 버튼 컴포넌트
 */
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
                background: "linear-gradient(90deg, #d77a61 0%, #d95d77 100%)",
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

/**
 * 캡처 영역(정사각형) 표시 컴포넌트
 */
const BoundsDisplay = track(() => {
  const editor = useEditor();
  const cameraOptions = editor.getCameraOptions();

  if (!cameraOptions.constraints) return null;

  const {
    constraints: {
      bounds: { x, y },
    },
  } = cameraOptions;

  return (
    <div
      className={styles.boundsDisplay}
      style={{ top: y, left: x, width: SQUARE_SIZE, height: SQUARE_SIZE }}
    />
  );
});

/**
 * 드로잉 페이지 메인 컴포넌트
 */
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
  // 윈도우/메뉴 크기 상태 관리
  const [editorInstance, setEditorInstance] = useState(null);
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const [menuHeight, setMenuHeight] = useState(0);
  const menuRef = useRef(null);

  // 윈도우 리사이즈 핸들러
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
        isSubmitDisabled={isSubmitDisabled}
        onDisabledClick={() => setShowSubmitModal(true)}
      />
    ),
  };

  // 캔버스 크기
  const canvasWidth = DEFAULT_CANVAS_WIDTH;
  const canvasHeight = DEFAULT_CANVAS_HEIGHT;

  return (
    <div className={styles.drawingPage}>
      {/* 상단 메뉴바 */}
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
      {/* 제출 불가 모달 */}
      {showSubmitModal && (
        <SubmitDisabledModal onClose={() => setShowSubmitModal(false)} />
      )}
    </div>
  );
};

export default DrawingPage;
