// ============================================================================
// External Dependencies
// ============================================================================
import React, { useState } from "react";
import { Tldraw, useEditor, track } from "@tldraw/tldraw";
import { Home, HelpCircle } from "lucide-react";
import "tldraw/tldraw.css";

// ============================================================================
// Internal Components & Modals
// ============================================================================
import QueueInfo from "../components/QueueInfo";
import GuideModal from "../components/Modals/GuideModal";
import ProcessingModal from "../components/Modals/ProcessingModal";
// import WarningModal from "../components/Modals/WarningModal";
import CategoryModal from "../components/Modals/CategoryModal";
import NoticeModal from "../components/Modals/NoticeModal";

// ============================================================================
// Utilities & Constants
// ============================================================================
import { handleSubmit, validateDrawing } from "../utils/drawingUtils";
import { SQUARE_SIZE } from "../data/constants";
import styles from "../styles/DrawingPage.module.css";
import { warningManager } from "../managers/WarningManager";

// ============================================================================
// Camera Configuration
// ============================================================================
const CAMERA_CONFIG = {
  constraints: {
    bounds: { x: 0, y: 0, w: SQUARE_SIZE, h: SQUARE_SIZE },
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
};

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
  const [drawingData, setDrawingData] = useState(undefined);

  // Notice Modal States
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [noticeType, setNoticeType] = useState("");
  const [noticeConfirm, setNoticeConfirm] = useState(() => {});

  // --------------------------------------------------------------------------
  // Event Handlers
  // --------------------------------------------------------------------------
  const onSubmit = async (selectedCategory) => {
    if (!editorInstance || !drawingData) {
      console.warn("[onSubmit] Missing required data:", {
        hasEditor: !!editorInstance,
        hasDrawing: !!drawingData,
      });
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
      <CanvasActionButton
        setCategoryOpen={setCategoryOpen}
        setDrawingData={setDrawingData}
        setNoticeOpen={setNoticeOpen}
        setNoticeType={setNoticeType}
        setNoticeConfirm={setNoticeConfirm}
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
        onSubmit={onSubmit}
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
        <Tldraw
          cameraOptions={CAMERA_CONFIG}
          onMount={handleEditorMount}
          overrides={{ tools: configureTools }}
          components={components}
        />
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
function CanvasActionButton({
  setCategoryOpen,
  setDrawingData,
  setNoticeOpen,
  setNoticeType,
  setNoticeConfirm,
}) {
  const editor = useEditor();
  const [isPending, setIsPending] = useState(false);

  const handleNewDrawing = () => {
    setNoticeType("deleteConfirm");
    setNoticeOpen(true);
    setNoticeConfirm(() => (editorInstance) => {
      const shapeIds = Array.from(editorInstance.getCurrentPageShapeIds());
      editorInstance.deleteShapes(shapeIds);
    });
  };

  const handleSubmitClick = async () => {
    setIsPending(true);

    try {
      const validatedData = await validateDrawing(editor);
      setDrawingData?.(validatedData);
      setCategoryOpen?.(true);
    } catch (error) {
      warningManager.show(error.message);
    }

    setIsPending(false);
  };

  const handleMouseInteraction = (e, scale) => {
    e.currentTarget.style.transform = `scale(${scale})`;
  };

  return (
    <div className={styles.buttonGroup}>
      <button className={styles.newDrawButton} onClick={handleNewDrawing}>
        새로 그리기
      </button>
      <button
        className={styles.submitButton}
        onClick={handleSubmitClick}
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
