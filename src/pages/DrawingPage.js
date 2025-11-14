// ============================================================================
// External Dependencies
// ============================================================================
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Tldraw, useEditor, track } from "@tldraw/tldraw";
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
  setGeneratedImageUrl, // 추가
} from "../store/slices/appSlice";
import { selectConstant, loadConstants } from "../store/slices/constantsSlice";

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
const ALLOWED_TOOLS = ["draw", "eraser"];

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
  const queueCount = useSelector(selectConstant("QUEUE_COUNT"));

  const [editorInstance, setEditorInstance] = useState(null);
  const [showProcessing, setShowProcessing] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showCategory, setShowCategory] = useState(false);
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
  // DrawingPage 진입 시 constants 업데이트
  useEffect(() => {
    dispatch(loadConstants());
  }, [dispatch]);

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
    noticeManager.showInfo(
      "그림을 모두 지우고 새로운 캔버스를 만들까요?",
      () => {
        const shapeIds = Array.from(editorInstance.getCurrentPageShapeIds());
        editorInstance.deleteShapes(shapeIds);
      },
      "새로 그리기"
    );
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
      setShowCategory(true);
    } catch (error) {
      noticeManager.showWarning(error.message);
    } finally {
      setIsPending(false);
    }
  };

  const handleCategorySelected = async (selectedCategory) => {
    if (!preparedDrawing) {
      console.warn("[handleCategorySelected] No prepared drawing data");
      return;
    }

    try {
      setShowCategory(false);
      setShowProcessing(true);

      await processDrawingSubmission(
        preparedDrawing,
        selectedCategory,
        (url) => dispatch(setSubmitImageUrl(url)),
        (no) => dispatch(setIslandNo(no)),
        (page) => dispatch(setCurrentPage(page)),
        (url) => dispatch(setGeneratedImageUrl(url)) // 추가
      );
    } catch (error) {
      noticeManager.showWarning(error.message);
      console.error("Submit error:", error);
      setShowProcessing(false);
    }
  };

  const handleGoHome = () => {
    noticeManager.showInfo(
      "홈으로 이동하면 그린 그림이 모두 지워집니다. 이동할까요?",
      () => {
        dispatch(setCurrentPage("main"));
      },
      "홈으로 이동"
    );
  };

  // ========== Render ==========
  return (
    <div className={styles.drawingPage}>
      <style>{`
      .tl-watermark_SEE-LICENSE,
      .tlui-navigation-panel,
      .tlui-layout__top__right {
        display: none !important;
      }
    `}</style>
      {/* Modals */}
      {showCategory && (
        <CategoryModal
          onSubmit={handleCategorySelected}
          onClose={() => setShowCategory(false)}
        />
      )}
      {showProcessing && (
        <ProcessingModal imageUrl={submitImageUrl} queueCount={queueCount} />
      )}
      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}

      {/* Header */}
      <div className={styles.menuBar}>
        <div className={styles.menuTitle}>
          <div className={styles.guidePanel}>
            <button
              onClick={handleGoHome}
              className={styles.homeButton}
              aria-label="Home"
            >
              <img
                src="/icons/1.Home-b.png"
                alt="홈"
                className={styles.homeIconOnly}
              />
              <span className={styles.homeLabel}>홈으로 이동</span>
            </button>
            <button
              onClick={() => setShowGuide(true)}
              className={styles.guideButton}
              aria-label="사용 가이드"
            >
              <img
                src="/icons/2.Guide-b.png"
                alt="가이드"
                className={styles.guideIconOnly}
              />
              <span className={styles.guideLabel}>사용 가이드</span>
            </button>
          </div>
          <h2 className={styles.titleText}>캔버스에 섬의 모습을 그려보세요</h2>
          <button
            className={styles.submitButton}
            onClick={handlePrepareSubmit}
            disabled={isPending || !editorInstance}
          >
            제출하기
          </button>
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

      {/* Canvas Action Buttons */}
      <button
        className={styles.newDrawButton}
        onClick={handleResetCanvas}
        aria-label="전체 삭제"
      >
        <img src="/icons/delete.svg" alt="전체 삭제" />
      </button>
    </div>
  );
};

export default DrawingPage;
