import { SQUARE_SIZE } from "../data/constants";

/**
 * 박스 영역 안의 shape만 필터링하여 서버 요구 구조로 변환
 * @param {Array} allShapes
 * @param {Object} box
 * @returns {Array}
 */
export function getFilteredShapesData(allShapes, box) {
  return allShapes
    .filter((shape) => {
      const boxMinX = box.x;
      const boxMinY = box.y;
      const boxMaxX = box.x + SQUARE_SIZE;
      const boxMaxY = box.y + SQUARE_SIZE;

      if (shape.props.segments && Array.isArray(shape.props.segments)) {
        for (const segment of shape.props.segments) {
          if (!segment.points) continue;
          for (const pt of segment.points) {
            const absX = shape.x + pt.x;
            const absY = shape.y + pt.y;
            if (
              absX >= boxMinX &&
              absX <= boxMaxX &&
              absY >= boxMinY &&
              absY <= boxMaxY
            ) {
              return true;
            }
          }
        }
        return false;
      }
      return false;
    })
    .map((shape) => {
      const newX = +(shape.x - box.x).toFixed(2);
      const newY = +(SQUARE_SIZE - (shape.y - box.y)).toFixed(2);
      return {
        name: shape.id,
        color: shape.props.color,
        x: newX,
        y: newY,
        points: shape.props.segments
          ? shape.props.segments.flatMap((s) =>
              Array.isArray(s.points)
                ? s.points.map((pt) => ({
                    x: +(pt.x + newX).toFixed(2),
                    y: +(-pt.y + newY).toFixed(2),
                  }))
                : []
            )
          : [],
      };
    });
}
