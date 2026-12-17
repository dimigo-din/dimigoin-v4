import type { ButtonHTMLAttributes } from "react";
import styled, { css, type DefaultTheme } from "styled-components";
import { disabledStyle, interaction, typo } from "../../../styles/mixins.ts";
import { type IconName, UIIcon } from "./Icon.tsx";

export type ChipTone = "Outlined" | "Grayscale" | "Accent" | "Solid";

export interface UIChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: ChipTone;
  /** Figma `Status` (선택 여부) */
  selected?: boolean;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
}

const palette = (theme: DefaultTheme, tone: ChipTone, selected: boolean) => {
  const c = theme.Colors;
  if (selected) {
    switch (tone) {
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
          background-color: ${c.Components.Fill.Inverted.Secondary};
          color: ${c.Content.Inverted.Primary};
        `;
    }
  }
  switch (tone) {
    case "Outlined":
      return css`
        background-color: transparent;
        box-shadow: inset 0 0 0 1px ${c.Line.Outline};
        color: ${c.Content.Standard.Secondary};
      `;
    case "Grayscale":
      return css`
        background-color: ${c.Components.Translucent.Primary};
        color: ${c.Content.Standard.Secondary};
      `;
    case "Accent":
      return css`
        background-color: ${c.Core.Brand.Tertiary};
        color: ${c.Core.Brand.Primary};
      `;
    default:
      return css`
        background-color: ${c.Solid.Translucent.Blue};
        color: ${c.Solid.Blue};
      `;
  }
};

const Root = styled.button<{ $tone: ChipTone; $selected: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  height: 2rem;
  min-width: 2rem;
  padding: 0.375rem 0.75rem;
  gap: 0.375rem;
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  white-space: nowrap;
  cursor: pointer;
  ${({ $selected }) => typo("Footnote", $selected ? "strong" : "weak")}
  ${({ theme, $tone, $selected }) => palette(theme, $tone, $selected)}
  ${interaction()}
  ${disabledStyle}
`;

/**
 * Atom / Chip
 * @figma-node 534:1678
 */
export function UIChip({
  tone = "Outlined",
  selected = false,
  leadingIcon,
  trailingIcon,
  type = "button",
  children,
  ...props
}: UIChipProps) {
  return (
    <Root
      type={type}
      $tone={tone}
      $selected={selected}
      aria-pressed={props.role ? undefined : selected}
      {...props}
    >
      {leadingIcon ? <UIIcon name={leadingIcon} size={16} /> : null}
      {children}
      {trailingIcon ? <UIIcon name={trailingIcon} size={16} /> : null}
    </Root>
  );
}
