import type { ButtonHTMLAttributes } from "react";
import styled from "styled-components";
import { disabledStyle, interaction, typo } from "../../../styles/mixins.ts";
import { type IconName, UIIcon } from "./Icon.tsx";

export type TextButtonSize = "Large" | "Medium" | "Small";
export type TextButtonTone = "Grayscale" | "Accent" | "Negative";

export interface UITextButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: TextButtonSize;
  tone?: TextButtonTone;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
}

const sizeSpec = {
  Large: { min: "1.5rem", gap: "0.5rem", font: "Body", icon: 24 },
  Medium: { min: "1.375rem", gap: "0.375rem", font: "Callout", icon: 20 },
  Small: { min: "1.25rem", gap: "0.25rem", font: "Footnote", icon: 16 },
} as const;

const Root = styled.button<{ $size: TextButtonSize; $tone: TextButtonTone }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  min-width: ${({ $size }) => sizeSpec[$size].min};
  min-height: ${({ $size }) => sizeSpec[$size].min};
  gap: ${({ $size }) => sizeSpec[$size].gap};
  padding: 0;
  border: 0;
  background: transparent;
  white-space: nowrap;
  cursor: pointer;
  color: ${({ theme, $tone }) =>
    $tone === "Accent"
      ? theme.Colors.Core.Brand.Primary
      : $tone === "Negative"
        ? theme.Colors.Core.Status.Negative
        : theme.Colors.Content.Standard.Primary};
  ${({ $size }) => typo(sizeSpec[$size].font, "weak")}
  ${({ theme }) => interaction("-0.25rem", theme.Component.Radius[200])}
  ${disabledStyle}
`;

/**
 * Atom / TextButton
 * @figma-node 534:1632
 */
export function UITextButton({
  size = "Medium",
  tone = "Grayscale",
  leadingIcon,
  trailingIcon,
  type = "button",
  children,
  ...props
}: UITextButtonProps) {
  const iconSize = sizeSpec[size].icon;
  return (
    <Root type={type} $size={size} $tone={tone} {...props}>
      {leadingIcon ? <UIIcon name={leadingIcon} size={iconSize} /> : null}
      {children}
      {trailingIcon ? <UIIcon name={trailingIcon} size={iconSize} /> : null}
    </Root>
  );
}
