import { useEffect, useRef, useState } from "react";
import { ref, getDownloadURL, listAll } from "firebase/storage";
import { storage } from "../firebase";

/**
 * Firebase Storage에서 미디어 파일을 프리로드하여 메모리에 유지하는 훅
 * 한 번 로드된 미디어는 앱이 종료될 때까지 메모리에 유지됨
 */

// 전역 캐시 (React Strict Mode에서도 한 번만 로드되도록)
const globalMediaCache = {
  video: null,
  url: null,
  isLoading: false,
};

const useMediaPreloader = () => {
  const preloadedMediaRef = useRef(null);
  const [downloadUrl, setDownloadUrl] = useState(globalMediaCache.url);

  const STORAGE_PATH = "mainPageBg";
  const FALLBACK_PATH = "/video/test.mp4";

  useEffect(() => {
    // 이미 전역 캐시에 로드되어 있으면 재사용
    if (globalMediaCache.video && globalMediaCache.url) {
      preloadedMediaRef.current = globalMediaCache.video;
      setDownloadUrl(globalMediaCache.url);
      return;
    }

    // 현재 로딩 중이면 대기
    if (globalMediaCache.isLoading) {
      return;
    }

    const loadMedia = async () => {
      try {
        globalMediaCache.isLoading = true;

        let url;
        let extension = "mp4";

        try {
          const storageRef = ref(storage, STORAGE_PATH);
          const fileList = await listAll(storageRef);

          if (fileList.items.length > 0) {
            const firstFile = fileList.items[0];
            url = await getDownloadURL(firstFile);
            extension = firstFile.name.split(".").pop().toLowerCase();
          } else {
            throw new Error("폴더에 파일이 없습니다.");
          }
        } catch (firebaseError) {
          url = process.env.PUBLIC_URL + FALLBACK_PATH;
          extension = FALLBACK_PATH.split(".").pop().toLowerCase();
        }

        const videoExtensions = ["mp4", "webm", "ogg", "mov", "avi"];
        const imageExtensions = [
          "jpg",
          "jpeg",
          "png",
          "gif",
          "webp",
          "svg",
          "bmp",
        ];

        if (videoExtensions.includes(extension)) {
          const video = document.createElement("video");
          video.src = url;
          video.preload = "auto";
          video.muted = true;
          video.loop = true;
          video.playsInline = true;

          await new Promise((resolve, reject) => {
            video.oncanplaythrough = resolve;
            video.onerror = reject;
            video.load();
          });

          globalMediaCache.video = video;
          globalMediaCache.url = url;
          preloadedMediaRef.current = video;
        } else if (imageExtensions.includes(extension)) {
          const img = new Image();
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = url;
          });

          globalMediaCache.video = img;
          globalMediaCache.url = url;
          preloadedMediaRef.current = img;
        }

        setDownloadUrl(url);
        globalMediaCache.isLoading = false;
      } catch (err) {
        globalMediaCache.isLoading = false;
      }
    };

    loadMedia();
  }, []);

  return { preloadedMediaRef, downloadUrl };
};

export default useMediaPreloader;
