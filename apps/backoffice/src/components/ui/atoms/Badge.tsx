import type { HTMLAttributes, ReactNode } from "react";
import styled, { css, type DefaultTheme } from "styled-components";
import { typo } from "../../../styles/mixins.ts";
import { type IconName, UIIcon } from "./Icon.tsx";

export type BadgeShape = "Normal" | "Circular" | "CircularText";
export type BadgeSize = "Large" | "Small";
/** `Positive` · `Warning` 은 Figma에 없는 코드 확장 (상태 표시용) */
export type BadgeTone = "Grayscale" | "Accent" | "Negative" | "Solid" | "Positive" | "Warning";

export interface UIBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma `Type` */
  shape?: BadgeShape;
  size?: BadgeSize;
  /** Figma `Theme` */
  tone?: BadgeTone;
  leadingIcon?: IconName;
  children?: ReactNode;
}

const palette = (theme: DefaultTheme, tone: BadgeTone) => {
  const c = theme.Colors;
  return {
    Grayscale: {
      bg: c.Components.Translucent.Tertiary,
      fg: c.Content.Standard.Secondary,
      dot: c.Components.Fill.Inverted.Primary,
    },
    Accent: { bg: c.Core.Brand.Tertiary, fg: c.Core.Brand.Primary, dot: c.Core.Brand.Primary },
    Negative: {
      bg: c.Core.Status.Translucent.Negative,
      fg: c.Core.Status.Negative,
      dot: c.Core.Status.Negative,
    },
    Solid: { bg: c.Solid.Translucent.Blue, fg: c.Solid.Blue, dot: c.Solid.Blue },
    Positive: {
      bg: c.Core.Status.Translucent.Positive,
      fg: c.Core.Status.Positive,
      dot: c.Core.Status.Positive,
    },
    // 노랑 글자는 대비가 낮아 Orange 를 글자색으로 사용
    Warning: {
      bg: c.Core.Status.Translucent.Warning,
      fg: c.Solid.Orange,
      dot: c.Core.Status.Warning,
    },
  }[tone];
};

const Root = styled.span<{ $shape: BadgeShape; $size: BadgeSize; $tone: BadgeTone }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  white-space: nowrap;

  ${({ theme, $shape, $size, $tone }) => {
    const p = palette(theme, $tone);
    const r = theme.Component.Radius;
    if ($shape === "Circular") {
      const d = $size === "Large" ? "0.375rem" : "0.25rem";
      return css`
        width: ${d};
        height: ${d};
        border-radius: ${r[100]};
        background-color: ${p.dot};
      `;
    }
    if ($shape === "CircularText") {
      const d = $size === "Large" ? "1.25rem" : "1rem";
      return css`
        min-width: ${d};
        height: ${d};
        padding: 0 0.25rem;
        border-radius: ${$size === "Large" ? r[500] : r[400]};
        background-color: ${p.bg};
        color: ${p.fg};
        ${typo($size === "Large" ? "Footnote" : "Caption", "weak")}
      `;
    }
    return css`
      gap: ${$size === "Large" ? "0.25rem" : "0.125rem"};
      padding: ${$size === "Large" ? "0.125rem 0.375rem" : "0.125rem 0.25rem"};
      border-radius: ${$size === "Large" ? r[200] : r[100]};
      background-color: ${p.bg};
      color: ${p.fg};
      ${typo($size === "Large" ? "Footnote" : "Caption", "weak")}
    `;
  }}
`;

/**
 * Atom / Badge
 * @figma-node 534:1438
 */
export function UIBadge({
  shape = "Normal",
  size = "Large",
  tone = "Grayscale",
  leadingIcon,
  children,
  ...props
}: UIBadgeProps) {
  return (
    <Root $shape={shape} $size={size} $tone={tone} {...props}>
      {shape === "Normal" && leadingIcon ? (
        <UIIcon name={leadingIcon} size={size === "Large" ? 16 : 12} />
      ) : null}
      {shape === "Circular" ? null : children}
    </Root>
  );
}
