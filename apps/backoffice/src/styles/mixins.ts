import { css } from "styled-components";
import type { FontWeightKey, TypographyKey } from "./tokens/index.ts";

/**
 * Figma 텍스트 스타일(`Body/Strong` 등)을 그대로 적용합니다.
 *
 * @example
 *   const Title = styled.h2`${typo("Headline", "strong")}`;
 */
export const typo = (variant: TypographyKey, weight: FontWeightKey = "regular") => css`
  font-size: ${({ theme }) => theme.Font[variant].size};
  line-height: ${({ theme }) => theme.Font[variant].lineHeight};
  letter-spacing: ${({ theme }) => theme.Font[variant].letterSpacing};
  font-weight: ${({ theme }) => theme.Font[variant].weight[weight]};
`;

/**
 * Atom `Interaction` (Normal · Hovered · Focussed · Pressed)
 * @figma-node 543:1037
 *
 * 컴포넌트 위에 반투명 오버레이를 덮어 상태를 표현합니다.
 * 적용 대상은 `position: relative` 가 아니어도 됩니다(내부에서 지정).
 *
 * @param inset  오버레이 확장 범위 (Figma Interaction 레이어의 inset, 예: "-4px")
 * @param radius 오버레이 모서리 (기본: 부모 radius 상속)
 */
export const interaction = (inset = "0px", radius = "inherit") => css`
  position: relative;
  isolation: isolate;

  &::after {
    content: "";
    position: absolute;
    inset: ${inset};
    border-radius: ${radius};
    background-color: transparent;
    pointer-events: none;
    transition: background-color 120ms ease;
  }

  &:hover:not(:disabled):not([aria-disabled="true"])::after {
    background-color: ${({ theme }) => theme.Colors.Components.Interaction.Hover};
  }

  &:focus-visible {
    outline: none;
  }

  &:focus-visible::after {
    background-color: ${({ theme }) => theme.Colors.Components.Interaction.Focussed};
  }

  &:active:not(:disabled):not([aria-disabled="true"])::after {
    background-color: ${({ theme }) => theme.Colors.Components.Interaction.Pressed};
  }
`;

/** Figma `Disabled=true` 공통 표현 (opacity 30%) */
export const disabledStyle = css`
  &:disabled,
  &[aria-disabled="true"] {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;
