import type { ButtonHTMLAttributes } from "react";
import styled from "styled-components";
import { disabledStyle, typo } from "../../../styles/mixins.ts";
import { type IconName, UIIcon } from "./Icon.tsx";

const Root = styled.button<{ $active: boolean }>`
  flex: 1 1 0;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding: 0.5rem 0.75rem;
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  background-color: ${({ theme, $active }) =>
    $active ? theme.Colors.Components.Translucent.Interactive : "transparent"};
  color: ${({ theme, $active }) =>
    $active ? theme.Colors.Content.Standard.Primary : theme.Colors.Content.Standard.Quaternary};
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease;
  ${({ $active }) => typo("Body", $active ? "strong" : "weak")}
  ${disabledStyle}

  &:hover:not(:disabled) {
    color: ${({ theme, $active }) =>
      $active ? theme.Colors.Content.Standard.Primary : theme.Colors.Content.Standard.Tertiary};
  }

  > span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

export interface UISegmentProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Figma `Activated` */
  active?: boolean;
  leadingIcon?: IconName;
}

/**
 * Atom / Segment — Molecule `SegmentedControl` 의 항목
 * @figma-node 3363:988
 */
export function UISegment({
  active = false,
  leadingIcon,
  type = "button",
  children,
  ...props
}: UISegmentProps) {
  return (
    <Root type={type} role="tab" aria-selected={active} $active={active} {...props}>
      {leadingIcon ? <UIIcon name={leadingIcon} size={20} /> : null}
      <span>{children}</span>
    </Root>
  );
}
