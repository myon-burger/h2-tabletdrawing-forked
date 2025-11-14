// ============================================================================
// External Dependencies
// ============================================================================
import React from "react";
import { useSelector } from "react-redux";

// ============================================================================
// Pages
// ============================================================================
import MainPage from "./pages/MainPage";
import DrawingPage from "./pages/DrawingPage";
import CompletePage from "./pages/CompletePage";

// ============================================================================
// Components
// ============================================================================
import NoticeModal from "./components/NoticeModal";

// ============================================================================
// Hooks
// ============================================================================
import useAppInitializer from "./hooks/useAppInitializer";
import usePageTimer from "./hooks/usePageTimer";
import useNoticeManager from "./hooks/useNoticeManager";
import useMediaPreloader from "./hooks/useMediaPreloader";

// ============================================================================
// Main Component
// ============================================================================
const App = () => {
  const { currentPage, submitImageUrl, islandNo } = useSelector(
    (state) => state.app
  );

  // ========== Initialization ==========
  useAppInitializer();
  useNoticeManager();
  usePageTimer(currentPage);

  // ========== Preload Background Media ==========
  const { preloadedMediaRef, downloadUrl } = useMediaPreloader();

  // ========== Render ==========
  return (
    <div style={{ userSelect: "none" }}>
      {currentPage === "main" && (
        <MainPage
          backgroundUrl={downloadUrl}
          preloadedMediaRef={preloadedMediaRef}
        />
      )}
      {currentPage === "drawing" && <DrawingPage />}
      {currentPage === "complete" && (
        <CompletePage imageUrl={submitImageUrl} islandNo={islandNo} />
      )}
      <NoticeModal />
    </div>
  );
};

export default App;
