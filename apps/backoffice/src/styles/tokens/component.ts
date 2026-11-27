/**
 * Factory 94 — Foundation / Component
 *
 * Figma 변수 컬렉션 `Component`(Radius · Spacing)를 미러링합니다.
 * @figma-node 364:277
 */

export const radius = {
  100: "4px",
  200: "6px",
  300: "8px",
  400: "12px",
  500: "14px",
  600: "16px",
  700: "20px",
  800: "24px",
  circle: "1000px",
} as const;

export const spacing = {
  50: "2px",
  100: "4px",
  150: "6px",
  200: "8px",
  300: "12px",
  400: "16px",
  500: "20px",
  550: "24px",
  600: "28px",
  700: "32px",
  750: "36px",
  800: "40px",
  850: "48px",
  900: "64px",
  950: "72px",
  1000: "80px",
} as const;

/** Inform/Toast 등에서 쓰는 그림자 (Figma 효과 값) */
export const shadow = {
  floating: "0px 4px 24px 0px rgba(32, 33, 40, 0.06)",
} as const;
