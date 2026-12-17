import type { ButtonHTMLAttributes } from "react";
import styled, { css, type DefaultTheme } from "styled-components";
import { interaction, typo } from "../../../styles/mixins.ts";
import { type IconName, UIIcon } from "./Icon.tsx";

export type IconButtonSize = "Large" | "Medium";
export type IconButtonTone = "Outline" | "Grayscale" | "Accent" | "Solid" | "Badged" | "BadgedText";

export interface UIIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  /** 접근성 레이블 (아이콘만 있으므로 필수) */
  "aria-label": string;
  size?: IconButtonSize;
  /**
   * Figma `Theme`. `Badged`/`BadgedText` 는 배경 없이 아이콘만 표시하고,
   * `badge` 가 있을 때만 배지(점 · 텍스트)를 붙입니다. → 배경 없는 아이콘 버튼으로도 사용
   */
  tone?: IconButtonTone;
  /** `Badged`: true 면 점 표시 · `BadgedText`: 배지에 표시할 텍스트 */
  badge?: boolean | string | number;
}

const spec = {
  Large: { padding: "0.375rem", radius: "700", icon: 24, badgeOffset: "-0.1875rem" },
  Medium: { padding: "0.25rem", radius: "600", icon: 20, badgeOffset: "-0.125rem" },
} as const;

const surface = (theme: DefaultTheme, tone: IconButtonTone) => {
  const c = theme.Colors;
  switch (tone) {
    case "Outline":
      return css`
        background-color: ${c.Components.Fill.Standard.Primary};
        box-shadow: inset 0 0 0 1px ${c.Line.Outline};
        color: ${c.Content.Standard.Primary};
      `;
    case "Grayscale":
      return css`
        background-color: ${c.Components.Translucent.Primary};
        color: ${c.Content.Standard.Primary};
      `;
    case "Accent":
      return css`
        background-color: ${c.Core.Brand.Primary};
        color: ${c.Solid.White};
      `;
    case "Solid":
      return css`
        background-color: ${c.Solid.Blue};
        color: ${c.Solid.White};
      `;
    default:
      return css`
        background-color: transparent;
        color: ${c.Content.Standard.Primary};
      `;
  }
};

const Root = styled.button<{ $size: IconButtonSize; $tone: IconButtonTone }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 0;
  cursor: pointer;
  padding: ${({ $size, $tone }) => ($tone.startsWith("Badged") ? "0" : spec[$size].padding)};
  border-radius: ${({ theme, $size }) => theme.Component.Radius[spec[$size].radius]};
  ${({ theme, $tone }) => surface(theme, $tone)}
  ${({ $tone, $size }) => interaction($tone.startsWith("Badged") ? ($size === "Large" ? "-0.375rem" : "-0.25rem") : "0px")}

  &:disabled {
    opacity: 0.2;
    cursor: not-allowed;
  }
`;

const Dot = styled.span<{ $size: IconButtonSize }>`
  position: absolute;
  top: ${({ $size }) => spec[$size].badgeOffset};
  right: ${({ $size }) => spec[$size].badgeOffset};
  width: ${({ $size }) => ($size === "Large" ? "0.375rem" : "0.25rem")};
  height: ${({ $size }) => ($size === "Large" ? "0.375rem" : "0.25rem")};
  border-radius: ${({ theme }) => theme.Component.Radius[100]};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Inverted.Primary};
`;

const TextBadge = styled.span<{ $size: IconButtonSize }>`
  position: absolute;
  left: ${({ $size }) => ($size === "Large" ? "1.25rem" : "1.125rem")};
  top: ${({ $size }) => ($size === "Large" ? "-1rem" : "-0.875rem")};
  min-width: ${({ $size }) => ($size === "Large" ? "1.25rem" : "1rem")};
  height: ${({ $size }) => ($size === "Large" ? "1.25rem" : "1rem")};
  padding: ${({ $size }) => ($size === "Large" ? "0 0.25rem" : "0 0.25rem")};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme, $size }) => ($size === "Large" ? theme.Component.Radius[500] : theme.Component.Radius[400])};
  background-color: ${({ theme }) => theme.Colors.Components.Translucent.Tertiary};
  color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
  ${({ $size }) => typo($size === "Large" ? "Footnote" : "Caption", "weak")}
`;

/**
 * Atom / IconButton
 * @figma-node 563:4751
 */
export function UIIconButton({
  icon,
  size = "Large",
  tone = "Outline",
  badge,
  type = "button",
  ...props
}: UIIconButtonProps) {
  return (
    <Root type={type} $size={size} $tone={tone} {...props}>
      <UIIcon name={icon} size={spec[size].icon} />
      {tone === "Badged" && badge ? <Dot $size={size} /> : null}
      {tone === "BadgedText" && badge !== undefined && badge !== false ? (
        <TextBadge $size={size}>{badge}</TextBadge>
      ) : null}
    </Root>
  );
}
