import type { ButtonHTMLAttributes, ReactNode } from "react";
import styled, { css } from "styled-components";
import { disabledStyle, interaction, typo } from "../../../styles/mixins.ts";

const Root = styled.button<{ $active: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding: 0.6875rem 0.9375rem;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  border: 1px solid ${({ theme }) => theme.Colors.Line.Outline};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  cursor: pointer;
  text-align: center;
  ${interaction()}
  ${disabledStyle}

  ${({ theme, $active }) =>
    $active &&
    css`
      border-color: ${theme.Colors.Core.Brand.Primary};
      box-shadow: inset 0 0 0 1px ${theme.Colors.Core.Brand.Primary};
    `}
`;

const SubLabel = styled.span<{ $active: boolean }>`
  ${typo("Footnote", "weak")}
  color: ${({ theme, $active }) =>
    $active ? theme.Colors.Content.Standard.Secondary : theme.Colors.Content.Standard.Tertiary};
`;

const Label = styled.span<{ $active: boolean }>`
  ${({ $active }) => typo("Body", $active ? "strong" : "weak")}
  color: ${({ theme, $active }) =>
    $active ? theme.Colors.Content.Standard.Primary : theme.Colors.Content.Standard.Secondary};
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export interface UIOptionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Figma `Activated` */
  active?: boolean;
  label: ReactNode;
  subLabel?: ReactNode;
}

/**
 * Atom / Option
 * @figma-node 3301:1077
 */
export function UIOption({
  active = false,
  label,
  subLabel,
  type = "button",
  ...props
}: UIOptionProps) {
  return (
    <Root type={type} $active={active} aria-pressed={active} {...props}>
      {subLabel ? <SubLabel $active={active}>{subLabel}</SubLabel> : null}
      <Label $active={active}>{label}</Label>
    </Root>
  );
}
