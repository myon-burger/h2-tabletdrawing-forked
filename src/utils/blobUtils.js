import { SQUARE_SIZE } from "../data/constants";

/**
 * Blob을 DataURL로 변환
 * @param {Blob} blob
 * @returns {Promise<string>}
 */
export function blobToDataUrl(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

/**
 * Blob에 실제 그림이 있는지 검사 (알파 채널 확인)
 * @param {Blob} blob
 * @returns {Promise<boolean>}
 */
export async function checkHasDrawing(blob) {
  const img = new Image();
  img.src = URL.createObjectURL(blob);

  await new Promise((resolve) => (img.onload = resolve));

  const canvas = document.createElement("canvas");
  canvas.width = SQUARE_SIZE;
  canvas.height = SQUARE_SIZE;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);

  URL.revokeObjectURL(img.src);

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return data.some((_, i) => i % 4 === 3 && data[i] > 0);
}
