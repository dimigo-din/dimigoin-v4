import type { ButtonHTMLAttributes, ReactNode } from "react";
import styled, { css, type DefaultTheme } from "styled-components";
import { disabledStyle, interaction, typo } from "../../../styles/mixins.ts";
import { type IconName, UIIcon } from "./Icon.tsx";

export type ButtonSize = "Large" | "Medium" | "Small";
export type ButtonTone = "Grayscale" | "Accent" | "Negative";
export type ButtonVariant = "Primary" | "Secondary";

export interface UIButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Figma `Size` */
  size?: ButtonSize;
  /** Figma `Theme` */
  tone?: ButtonTone;
  /** Figma `Style` */
  variant?: ButtonVariant;
  /** 부모 너비를 꽉 채웁니다. (Figma 예시의 full-width 버튼) */
  fullWidth?: boolean;
  /** Figma `Leading Area` */
  leadingIcon?: IconName;
  /** Figma `Trailing Area` */
  trailingIcon?: IconName;
  leadingArea?: ReactNode;
  trailingArea?: ReactNode;
}

const sizeSpec = {
  Large: {
    height: "3.5rem",
    padding: "1rem 1.25rem",
    gap: "0.5rem",
    radius: "400",
    font: "Body",
    icon: 24,
  },
  Medium: {
    height: "2.875rem",
    padding: "0.75rem 1rem",
    gap: "0.375rem",
    radius: "400",
    font: "Callout",
    icon: 20,
  },
  Small: {
    height: "2rem",
    padding: "0.375rem 0.75rem",
    gap: "0.25rem",
    radius: "300",
    font: "Footnote",
    icon: 16,
  },
} as const;

const palette = (theme: DefaultTheme, tone: ButtonTone, variant: ButtonVariant) => {
  const c = theme.Colors;
  const map = {
    Grayscale: {
      Primary: [c.Components.Fill.Inverted.Primary, c.Content.Inverted.Primary],
      Secondary: [c.Components.Translucent.Secondary, c.Content.Standard.Primary],
    },
    Accent: {
      Primary: [c.Core.Brand.Primary, c.Solid.White],
      Secondary: [c.Core.Brand.Tertiary, c.Core.Brand.Primary],
    },
    Negative: {
      Primary: [c.Core.Status.Negative, c.Solid.White],
      Secondary: [c.Solid.Translucent.Red, c.Solid.Pink],
    },
  } as const;
  const [bg, fg] = map[tone][variant];
  return css`
    background-color: ${bg};
    color: ${fg};
  `;
};

const Root = styled.button<{
  $size: ButtonSize;
  $tone: ButtonTone;
  $variant: ButtonVariant;
  $fullWidth: boolean;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: ${({ $fullWidth }) => ($fullWidth ? "100%" : "auto")};
  height: ${({ $size }) => sizeSpec[$size].height};
  min-width: ${({ $size }) => sizeSpec[$size].height};
  padding: ${({ $size }) => sizeSpec[$size].padding};
  gap: ${({ $size }) => sizeSpec[$size].gap};
  border: 0;
  border-radius: ${({ theme, $size }) => theme.Component.Radius[sizeSpec[$size].radius]};
  white-space: nowrap;
  cursor: pointer;
  ${({ $size }) => typo(sizeSpec[$size].font, "strong")}
  ${({ theme, $tone, $variant }) => palette(theme, $tone, $variant)}
  ${interaction()}
  ${disabledStyle}

  > span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

/**
 * Atom / Button
 * @figma-node 534:1655
 *
 * | Figma        | Prop       |
 * |--------------|------------|
 * | Size         | `size`     |
 * | Theme        | `tone`     |
 * | Style        | `variant`  |
 * | Disabled     | `disabled` |
 * | Leading Area | `leadingIcon` / `leadingArea` |
 * | Trailing Area| `trailingIcon` / `trailingArea` |
 */
export function UIButton({
  size = "Medium",
  tone = "Accent",
  variant = "Primary",
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  leadingArea,
  trailingArea,
  type = "button",
  children,
  ...props
}: UIButtonProps) {
  const iconSize = sizeSpec[size].icon;
  return (
    <Root
      type={type}
      $size={size}
      $tone={tone}
      $variant={variant}
      $fullWidth={fullWidth}
      {...props}
    >
      {leadingIcon ? <UIIcon name={leadingIcon} size={iconSize} /> : leadingArea}
      {children !== undefined && children !== null ? <span>{children}</span> : null}
      {trailingIcon ? <UIIcon name={trailingIcon} size={iconSize} /> : trailingArea}
    </Root>
  );
}
