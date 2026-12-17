import type { ButtonHTMLAttributes } from "react";
import styled, { css } from "styled-components";
import { interaction } from "../../../styles/mixins.ts";
import { UIIcon } from "./Icon.tsx";

export type ControlKind = "Heart" | "Star" | "Toggle" | "Check" | "CheckFill" | "Radio";

export interface UIControlProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "type"> {
  /** Figma `Type` */
  kind?: ControlKind;
  /** Figma `Status` */
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}

const Root = styled.button<{ $kind: ControlKind; $checked: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  width: ${({ $kind }) => ($kind === "Toggle" ? "2.75rem" : "1.5rem")};
  height: 1.5rem;
  border-radius: ${({ theme, $kind }) =>
    $kind === "Toggle" || $kind === "Radio" || $kind === "Heart" || $kind === "Star"
      ? theme.Component.Radius[500]
      : theme.Component.Radius[200]};
  ${({ $kind }) => ($kind === "Toggle" ? "" : interaction("-0.125rem"))}

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

const Glyph = styled.span<{ $tone: "off" | "accent" | "pink" | "yellow" }>`
  display: inline-flex;
  color: ${({ theme, $tone }) =>
    $tone === "accent"
      ? theme.Colors.Core.Brand.Primary
      : $tone === "pink"
        ? theme.Colors.Solid.Pink
        : $tone === "yellow"
          ? theme.Colors.Solid.Yellow
          : theme.Colors.Content.Standard.Quaternary};
`;

const Box = styled.span<{ $checked: boolean }>`
  width: 1.5rem;
  height: 1.5rem;
  padding: 0.125rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.Component.Radius[100]};
  ${({ theme, $checked }) =>
    $checked
      ? css`
          background-color: ${theme.Colors.Core.Brand.Primary};
          color: ${theme.Colors.Solid.White};
        `
      : css`
          box-shadow: inset 0 0 0 1px ${theme.Colors.Line.Outline};
          color: transparent;
        `}
`;

const Radio = styled.span<{ $checked: boolean }>`
  width: 1.5rem;
  height: 1.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  ${({ theme, $checked }) =>
    $checked
      ? css`
          background-color: ${theme.Colors.Core.Brand.Primary};
        `
      : css`
          box-shadow: inset 0 0 0 1px ${theme.Colors.Line.Outline};
        `}

  &::after {
    content: "";
    width: 0.625rem;
    height: 0.625rem;
    border-radius: ${({ theme }) => theme.Component.Radius[300]};
    background-color: ${({ theme, $checked }) => ($checked ? theme.Colors.Solid.White : "transparent")};
  }
`;

const Track = styled.span<{ $checked: boolean }>`
  position: relative;
  width: 2.75rem;
  height: 1.5rem;
  border-radius: ${({ theme }) => theme.Component.Radius.circle};
  background-color: ${({ theme, $checked }) =>
    $checked ? theme.Colors.Core.Brand.Primary : theme.Colors.Components.Translucent.Primary};
  transition: background-color 160ms ease;

  &::after {
    content: "";
    position: absolute;
    top: 0.125rem;
    left: ${({ $checked }) => ($checked ? "1.375rem" : "0.125rem")};
    width: 1.25rem;
    height: 1.25rem;
    border-radius: ${({ theme }) => theme.Component.Radius.circle};
    background-color: ${({ theme }) => theme.Colors.Solid.White};
    box-shadow: 0 1px 0.1875rem rgba(0, 0, 0, 0.12);
    transition: left 160ms ease;
  }
`;

const roleOf = (kind: ControlKind) =>
  kind === "Toggle" ? "switch" : kind === "Radio" ? "radio" : "checkbox";

/**
 * Atom / Control
 * @figma-node 534:1489
 */
export function UIControl({
  kind = "CheckFill",
  checked = false,
  onChange,
  onClick,
  ...props
}: UIControlProps) {
  return (
    <Root
      type="button"
      role={roleOf(kind)}
      aria-checked={checked}
      $kind={kind}
      $checked={checked}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) onChange?.(!checked);
      }}
      {...props}
    >
      {kind === "Heart" ? (
        <Glyph $tone={checked ? "pink" : "off"}>
          <UIIcon name={checked ? "heart_fill" : "heart"} />
        </Glyph>
      ) : null}
      {kind === "Star" ? (
        <Glyph $tone={checked ? "yellow" : "off"}>
          <UIIcon name={checked ? "star_fill" : "star"} />
        </Glyph>
      ) : null}
      {kind === "Check" ? (
        <Glyph $tone={checked ? "accent" : "off"}>
          <UIIcon name="check" />
        </Glyph>
      ) : null}
      {kind === "CheckFill" ? (
        <Box $checked={checked}>
          <UIIcon name="check" size={20} />
        </Box>
      ) : null}
      {kind === "Radio" ? <Radio $checked={checked} /> : null}
      {kind === "Toggle" ? <Track $checked={checked} /> : null}
    </Root>
  );
}
