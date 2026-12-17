/**
 * 화면 비율 유지용 단위
 *
 * 디자인(Figma) 기준 폭 1920px 에서 1rem = 16px 입니다.
 * 루트 글자 크기(`App.style.ts`)가 화면 폭에 비례해 바뀌므로, rem 으로 쓴 크기는
 * 어느 모니터에서든 디자인과 같은 비율로 보입니다. (휴대폰은 1배 고정)
 *
 * 1px 선(테두리 · 구분선)은 흐려지지 않도록 px 로 둡니다.
 */

/** 디자인 기준 폭 (px) */
export const DESIGN_WIDTH = 1920;
/** 기준 폭에서의 1rem (px) */
export const BASE_FONT_SIZE = 16;
/** 화면 비율 하한 · 상한 */
export const MIN_SCALE = 0.8;
export const MAX_SCALE = 1.25;

/** 디자인 px 값을 rem 문자열로. 예) rem(24) → "1.5rem" */
export const rem = (px: number) => `${px / BASE_FONT_SIZE}rem`;
