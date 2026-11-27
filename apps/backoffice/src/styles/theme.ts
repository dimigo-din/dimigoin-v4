/**
 * styled-components 테마.
 *
 * 값은 모두 `./tokens` (Figma Foundation 미러)에서 가져옵니다.
 * 이 파일에 색상/크기 리터럴을 직접 쓰지 마세요.
 */
import { color, fontFamily, radius, shadow, spacing, typography } from "./tokens/index.ts";

const shared = {
  Component: {
    Radius: radius,
    Spacing: spacing,
    Shadow: shadow,
  },
  Font: typography,
  FontFamily: fontFamily,
};

export const lightTheme = {
  ...shared,
  mode: "light" as "light" | "dark",
  Colors: color.Light,
};

export const darkTheme: AppTheme = {
  ...shared,
  mode: "dark",
  Colors: color.Dark,
};

export type AppTheme = typeof lightTheme;
