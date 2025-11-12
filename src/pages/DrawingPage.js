// ============================================================================
// External Dependencies
// ============================================================================
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Tldraw, useEditor, track } from "@tldraw/tldraw";
import { Home, HelpCircle } from "lucide-react";
import "tldraw/tldraw.css";

// ============================================================================
// Internal Components & Modals
// ============================================================================
import GuideModal from "../components/GuideModal";
import ProcessingModal from "../components/ProcessingModal";
import CategoryModal from "../components/CategoryModal";

// ============================================================================
// Redux
// ============================================================================
import {
  setCurrentPage,
  setSubmitImageUrl,
  setIslandNo,
} from "../store/slices/appSlice";
import { selectConstant } from "../store/slices/constantsSlice";

// ============================================================================
// Utilities
// ============================================================================
import {
  processDrawingSubmission,
  validateAndPrepareDrawing,
} from "../utils/drawingUtils";
import { noticeManager } from "../utils/NoticeManager";
import styles from "../.styles/DrawingPage.module.css";

// ============================================================================
// Sub Components
// ============================================================================

/**
 * Canvas Bounds Display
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

// ============================================================================
// Constants
// ============================================================================
const ALLOWED_TOOLS = ["draw", "eraser", "select", "hand"];

const TLDRAW_COMPONENTS = {
  ActionsMenu: null,
  HelpMenu: null,
  MainMenu: null,
  PageMenu: null,
  QuickActions: null,
  OnTheCanvas: BoundsDisplay,
  SharePanel: null, // 제거
};

// ============================================================================
// Main Component
// ============================================================================
const DrawingPage = () => {
  const dispatch = useDispatch();
  const submitImageUrl = useSelector((state) => state.app.submitImageUrl);
  const squareSize = useSelector(selectConstant("SQUARE_SIZE"));

  const [editorInstance, setEditorInstance] = useState(null);
  const [processingOpen, setProcessingOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [preparedDrawing, setPreparedDrawing] = useState(null);
  const [cameraConfig, setCameraConfig] = useState(null);
  const [isPending, setIsPending] = useState(false);

  // ========== Camera Configuration ==========
  useEffect(() => {
    if (!squareSize) return;

    setCameraConfig({
      constraints: {
        bounds: { x: 0, y: 0, w: squareSize, h: squareSize },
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
  }, [squareSize]);

  // ========== Event Handlers ==========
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
        (url) => dispatch(setSubmitImageUrl(url)),
        (no) => dispatch(setIslandNo(no)),
        (page) => dispatch(setCurrentPage(page))
      );
    } catch (error) {
      noticeManager.showWarning(error.message);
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
    editor.user.updateUserPreferences({ locale: "en" });
  };

  const configureTools = (_editor, tools) => {
    Object.keys(tools).forEach((tool) => {
      if (!ALLOWED_TOOLS.includes(tool)) delete tools[tool];
    });
    return tools;
  };

  const handleResetCanvas = () => {
    if (!editorInstance) return;
    noticeManager.showInfo("그림을 모두 지우시겠습니까?", () => {
      const shapeIds = Array.from(editorInstance.getCurrentPageShapeIds());
      editorInstance.deleteShapes(shapeIds);
    });
  };

  const handlePrepareSubmit = async () => {
    if (!squareSize) {
      noticeManager.showWarning(
        "캔버스 크기를 불러오는 중입니다. 잠시 후 다시 시도해주세요."
      );
      return;
    }

    if (!editorInstance) return;

    setIsPending(true);

    try {
      const preparedData = await validateAndPrepareDrawing(
        editorInstance,
        squareSize
      );
      setPreparedDrawing(preparedData);
      setCategoryOpen(true);
    } catch (error) {
      noticeManager.showWarning(error.message);
    } finally {
      setIsPending(false);
    }
  };

  // ========== Render ==========
  return (
    <div className={styles.drawingPage}>
      {/* Modals */}
      <CategoryModal
        open={categoryOpen}
        setCategoryOpen={setCategoryOpen}
        onSubmit={handleCategorySelected}
      />
      <ProcessingModal open={processingOpen} imageUrl={submitImageUrl} />
      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}

      {/* Header */}
      <div className={styles.menuBar}>
        <div className={styles.menuTitle}>
          <h2 className={styles.titleText}>드로잉 캔버스</h2>
          <div className={styles.guidePanel}>
            <button
              onClick={() => dispatch(setCurrentPage("main"))}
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

      {/* Canvas */}
      <div className={styles.canvasArea}>
        {cameraConfig && (
          <Tldraw
            cameraOptions={cameraConfig}
            onMount={handleEditorMount}
            overrides={{ tools: configureTools }}
            components={TLDRAW_COMPONENTS}
          />
        )}
      </div>

      {/* Canvas Action Buttons - 외부로 이동 */}
      <div className={styles.buttonGroup}>
        <button className={styles.newDrawButton} onClick={handleResetCanvas}>
          새로 그리기
        </button>
        <button
          className={styles.submitButton}
          onClick={handlePrepareSubmit}
          disabled={isPending || !editorInstance}
          onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.97)")}
          onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          제출하기
        </button>
      </div>
    </div>
  );
};

export default DrawingPage;
