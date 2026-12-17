import { rem } from "../units.ts";

/**
 * Factory 94 — Foundation / Typography
 *
 * Figma 변수 컬렉션 `Typography`(100% 모드) · `Style`(Korean 모드)과
 * 로컬 텍스트 스타일(`Body/Strong` 등)을 미러링합니다.
 * @figma-node 153:261
 *
 * - Family: SUIT Variable
 * - Weight: Weak 400 · Regular 500 · Strong 700
 *   (Figma 변수 `Weight/Strong` 은 600이지만, 텍스트 스타일은 SUIT Bold(700)로 렌더링되므로 700을 씁니다.)
 * - Letter spacing: Paragraph · Display -3%, 그 외 -2%
 */

export const fontFamily =
  '"SUIT Variable", SUIT, -apple-system, BlinkMacSystemFont, system-ui, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';

export const fontWeight = {
  weak: 400,
  regular: 500,
  strong: 700,
} as const;

export type FontWeightKey = keyof typeof fontWeight;

interface TypeScale {
  size: string;
  lineHeight: string;
  letterSpacing: string;
  weight: typeof fontWeight;
}

const scale = (size: number, lineHeight: number, trackingPercent: number): TypeScale => ({
  size: rem(size),
  lineHeight: rem(lineHeight),
  letterSpacing: `${trackingPercent / 100}em`,
  weight: fontWeight,
});

export const typography = {
  Display: scale(48, 70, -3),
  Title: scale(24, 34, -2),
  Headline: scale(20, 28, -2),
  Body: scale(16, 24, -2),
  Callout: scale(14, 20, -2),
  Footnote: scale(12, 18, -2),
  Caption: scale(10, 14, -2),
  /** Molecule(SectionHeader, ItemList)에서 쓰는 비변수 스타일 `Label/Regular` */
  Label: scale(14, 22, -2),
  Paragraph_Large: scale(16, 28.8, -3),
  Paragraph_Small: scale(14, 24, -3),
} as const satisfies Record<string, TypeScale>;

export type TypographyKey = keyof typeof typography;
