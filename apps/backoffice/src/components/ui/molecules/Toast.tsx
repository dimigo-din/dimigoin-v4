import type { HTMLAttributes, ReactNode } from "react";
import styled from "styled-components";
import { typo } from "../../../styles/mixins.ts";
import { type IconName, UIIcon } from "../atoms/Icon.tsx";

export type ToastTone = "Accent" | "Positive" | "Warning" | "Negative" | "Grayscale";

const Root = styled.div<{ $tone: ToastTone }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  min-width: 280px;
  max-width: min(560px, calc(100vw - 32px));
  min-height: 48px;
  padding: 11px 23px;
  border-radius: ${({ theme }) => theme.Component.Radius.circle};
  border: 1px solid ${({ theme }) => theme.Colors.Line.Outline};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  box-shadow: ${({ theme }) => theme.Component.Shadow.floating};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Callout", "regular")}

  > svg {
    color: ${({ theme, $tone }) =>
      $tone === "Positive"
        ? theme.Colors.Core.Status.Positive
        : $tone === "Warning"
          ? theme.Colors.Core.Status.Warning
          : $tone === "Negative"
            ? theme.Colors.Core.Status.Negative
            : $tone === "Grayscale"
              ? theme.Colors.Content.Standard.Tertiary
              : theme.Colors.Core.Brand.Primary};
  }

  > span {
    text-align: center;
    word-break: keep-all;
  }
`;

export interface UIToastProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma `Leading Area` */
  icon?: IconName;
  /** 아이콘 색 (Figma는 Accent 한 가지 · 상태 색은 코드 확장) */
  tone?: ToastTone;
  children: ReactNode;
}

/**
 * Molecule / Inform/Toast
 * @figma-node 3339:1538
 *
 * Figma 너비는 280px 고정이지만, 관리자 화면의 긴 오류 메시지를 위해 최소 280px로 두고 늘어나게 했습니다.
 */
export function UIToast({ icon, tone = "Accent", children, ...props }: UIToastProps) {
  return (
    <Root role="status" $tone={tone} {...props}>
      {icon ? <UIIcon name={icon} /> : null}
      <span>{children}</span>
    </Root>
  );
}
