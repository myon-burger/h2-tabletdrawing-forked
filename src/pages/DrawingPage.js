// ============================================================================
// External Dependencies
// ============================================================================
import React, { useState, useEffect } from "react";
import { Tldraw, useEditor, track } from "@tldraw/tldraw";
import { Home, HelpCircle } from "lucide-react";
import "tldraw/tldraw.css";

// ============================================================================
// Internal Components & Modals
// ============================================================================
import QueueInfo from "../components/QueueInfo";
import GuideModal from "../components/Modals/GuideModal";
import ProcessingModal from "../components/Modals/ProcessingModal";
import CategoryModal from "../components/Modals/CategoryModal";
import NoticeModal from "../components/Modals/NoticeModal";

// ============================================================================
// Utilities & Constants
// ============================================================================
import {
  processDrawingSubmission,
  validateAndPrepareDrawing,
} from "../utils/drawingUtils";
import styles from "../styles/DrawingPage.module.css";
import { warningManager } from "../managers/WarningManager";
import { fetchConstant } from "../utils/constants";

// ============================================================================
// Tldraw Configuration
// ============================================================================
const ALLOWED_TOOLS = ["draw", "eraser", "select", "hand"];

// ============================================================================
// Main Component
// ============================================================================
const DrawingPage = ({
  setCurrentPage,
  submitImageUrl,
  setSubmitImageUrl,
  queueCount,
  queueTime,
  setIslandNo,
}) => {
  const [editorInstance, setEditorInstance] = useState(null);
  const [processingOpen, setProcessingOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [preparedDrawing, setPreparedDrawing] = useState(null);
  const [squareSize, setSquareSize] = useState(null);
  const [cameraConfig, setCameraConfig] = useState(null);

  // Notice Modal States
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [noticeType, setNoticeType] = useState("");
  const [noticeConfirm, setNoticeConfirm] = useState(() => {});

  useEffect(() => {
    fetchConstant("SQUARE_SIZE").then((size) => {
      setSquareSize(size);
      setCameraConfig({
        constraints: {
          bounds: { x: 0, y: 0, w: size, h: size },
          behavior: { x: "inside", y: "inside" },
          padding: { x: 70, y: 70 },
          origin: { x: 0.5, y: 0.5 },
          initialZoom: "fit-max",
          baseZoom: "fit-max",
        },
        isLocked: false,
        wheelBehavior: "pan",
        panSpeed: 1,
        zoomSpeed: 1,
        zoomSteps: [0.7, 1, 3],
      });
    });
  }, []);

  // --------------------------------------------------------------------------
  // Event Handlers
  // --------------------------------------------------------------------------

  /**
   * [실행순서 4-3] 카테고리 선택 완료 후 서버 제출 처리
   */
  const handleCategorySelected = async (selectedCategory) => {
    if (!preparedDrawing) {
      console.warn("[handleCategorySelected] No prepared drawing data");
      return;
    }

    try {
      await processDrawingSubmission(
        preparedDrawing,
        selectedCategory,
        setProcessingOpen,
        setSubmitImageUrl,
        setIslandNo,
        setCurrentPage
      );
    } catch (error) {
      if (error.status === 400) {
        warningManager.show(error.message);
      } else {
        alert(error.message);
      }
      console.error("Submit error:", error);
      setProcessingOpen(false);
    }
  };

  const handleEditorMount = (editor) => {
    setEditorInstance(editor);
    editor.setCurrentTool("draw");
    editor.getInitialMetaForShape = (shape) => ({
      ...shape.meta,
      createdAt: Date.now(),
    });
    editor.setCamera(editor.getCamera(), { reset: true });

    // 언어를 영어로 설정하여 번역 경고 방지
    editor.user.updateUserPreferences({ locale: "en" });
  };

  const configureTools = (_editor, tools) => {
    Object.keys(tools).forEach((tool) => {
      if (!ALLOWED_TOOLS.includes(tool)) {
        delete tools[tool];
      }
    });
    return tools;
  };

  // --------------------------------------------------------------------------
  // Component Configuration
  // --------------------------------------------------------------------------
  const components = {
    ActionsMenu: null,
    HelpMenu: null,
    MainMenu: null,
    PageMenu: null,
    QuickActions: null,
    OnTheCanvas: BoundsDisplay,
    SharePanel: () => (
      <CanvasActionButtons
        setCategoryOpen={setCategoryOpen}
        setPreparedDrawing={setPreparedDrawing}
        setNoticeOpen={setNoticeOpen}
        setNoticeType={setNoticeType}
        setNoticeConfirm={setNoticeConfirm}
        squareSize={squareSize}
      />
    ),
  };

  // --------------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------------
  return (
    <div className={styles.drawingPage}>
      {/* Modals */}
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
        onSubmit={handleCategorySelected}
        setNoticeOpen={setNoticeOpen}
        setNoticeType={setNoticeType}
        setNoticeConfirm={setNoticeConfirm}
      />
      <ProcessingModal open={processingOpen} imageUrl={submitImageUrl} />
      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}

      {/* Menu Bar */}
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
        <QueueInfo queueCount={queueCount} queueTime={queueTime} />
      </div>

      {/* Canvas Area */}
      <div className={styles.canvasArea}>
        {cameraConfig && (
          <Tldraw
            cameraOptions={cameraConfig}
            onMount={handleEditorMount}
            overrides={{ tools: configureTools }}
            components={components}
          />
        )}
      </div>
    </div>
  );
};

export default DrawingPage;

// ============================================================================
// Child Components
// ============================================================================

/**
 * Canvas action buttons for submit and reset
 */
function CanvasActionButtons({
  setCategoryOpen,
  setPreparedDrawing,
  setNoticeOpen,
  setNoticeType,
  setNoticeConfirm,
  squareSize,
}) {
  const editor = useEditor();
  const [isPending, setIsPending] = useState(false);

  /**
   * [실행순서 3-1] "새로 그리기" 버튼 클릭
   */
  const handleResetCanvas = () => {
    setNoticeType("deleteConfirm");
    setNoticeOpen(true);
    setNoticeConfirm(() => (editorInstance) => {
      const shapeIds = Array.from(editorInstance.getCurrentPageShapeIds());
      editorInstance.deleteShapes(shapeIds);
    });
  };

  /**
   * [실행순서 3-2] "제출하기" 버튼 클릭 → 검증 및 카테고리 선택 모달 열기
   */
  const handlePrepareSubmit = async () => {
    if (!squareSize) {
      warningManager.show(
        "캔버스 크기를 불러오는 중입니다. 잠시 후 다시 시도해주세요."
      );
      return;
    }

    setIsPending(true);

    try {
      // 검증 + 데이터 준비를 한 번에 처리
      const preparedData = await validateAndPrepareDrawing(editor, squareSize);
      setPreparedDrawing(preparedData);
      setCategoryOpen(true);
    } catch (error) {
      warningManager.show(error.message);
    } finally {
      setIsPending(false);
    }
  };

  const handleMouseInteraction = (e, scale) => {
    e.currentTarget.style.transform = `scale(${scale})`;
  };

  return (
    <div className={styles.buttonGroup}>
      <button className={styles.newDrawButton} onClick={handleResetCanvas}>
        새로 그리기
      </button>
      <button
        className={styles.submitButton}
        onClick={handlePrepareSubmit}
        disabled={isPending}
        onMouseDown={(e) => handleMouseInteraction(e, 0.97)}
        onMouseUp={(e) => handleMouseInteraction(e, 1)}
        onMouseLeave={(e) => handleMouseInteraction(e, 1)}
      >
        제출하기
      </button>
    </div>
  );
}

/**
 * Display canvas boundaries
 */
const BoundsDisplay = track(() => {
  const editor = useEditor();
  const cameraOptions = editor.getCameraOptions();

  if (!cameraOptions.constraints) return null;

  const { bounds } = cameraOptions.constraints;

  return (
    <div
      className={styles.boundsDisplay}
      style={{
        position: "absolute",
        top: bounds.y,
        left: bounds.x,
        width: bounds.w,
        height: bounds.h,
      }}
    />
  );
});
