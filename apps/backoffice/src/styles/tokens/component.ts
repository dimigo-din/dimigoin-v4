/**
 * Factory 94 — Foundation / Component
 *
 * Figma 변수 컬렉션 `Component`(Radius · Spacing)를 미러링합니다.
 * @figma-node 364:277
 */

export const radius = {
  100: "0.25rem",
  200: "0.375rem",
  300: "0.5rem",
  400: "0.75rem",
  500: "0.875rem",
  600: "1rem",
  700: "1.25rem",
  800: "1.5rem",
  circle: "62.5rem",
} as const;

export const spacing = {
  50: "0.125rem",
  100: "0.25rem",
  150: "0.375rem",
  200: "0.5rem",
  300: "0.75rem",
  400: "1rem",
  500: "1.25rem",
  550: "1.5rem",
  600: "1.75rem",
  700: "2rem",
  750: "2.25rem",
  800: "2.5rem",
  850: "3rem",
  900: "4rem",
  950: "4.5rem",
  1000: "5rem",
} as const;

/** Inform/Toast 등에서 쓰는 그림자 (Figma 효과 값) */
export const shadow = {
  floating: "0px 0.25rem 1.5rem 0px rgba(32, 33, 40, 0.06)",
} as const;
