import type { HTMLAttributes, ReactNode } from "react";
import styled, { css, type DefaultTheme } from "styled-components";
import { typo } from "../../../styles/mixins.ts";
import { type IconName, UIIcon } from "../atoms/Icon.tsx";

export type ToastTone = "Accent" | "Positive" | "Warning" | "Negative" | "Grayscale";

const toneColor = (theme: DefaultTheme, tone: ToastTone) => {
  const c = theme.Colors;
  switch (tone) {
    case "Positive":
      return { solid: c.Core.Status.Positive, tint: c.Core.Status.Translucent.Positive };
    case "Warning":
      return { solid: c.Core.Status.Warning, tint: c.Core.Status.Translucent.Warning };
    case "Negative":
      return { solid: c.Core.Status.Negative, tint: c.Core.Status.Translucent.Negative };
    case "Grayscale":
      return { solid: c.Content.Standard.Secondary, tint: c.Components.Translucent.Tertiary };
    default:
      return { solid: c.Core.Brand.Primary, tint: c.Core.Brand.Tertiary };
  }
};

const Root = styled.div<{ $tone: ToastTone; $hasIcon: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  min-width: 17.5rem;
  max-width: min(35rem, calc(100vw - 2rem));
  min-height: 3.5rem;
  padding: ${({ $hasIcon }) => ($hasIcon ? "0.625rem" : "0.625rem 1.5rem")};
  border-radius: ${({ theme }) => theme.Component.Radius.circle};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Body", "regular")}

  /* 밝은 화면 위에서도 떠 보이도록: 얇은 테두리 + 가까운 그림자 + 넓은 그림자 */
  ${({ theme, $tone }) => {
    const { solid } = toneColor(theme, $tone);
    const emphasized = $tone === "Negative" || $tone === "Warning";
    return css`
      border: 1px solid ${emphasized ? solid : theme.Colors.Line.Outline};
      box-shadow:
        0 0.125rem 0.375rem rgba(32, 33, 40, 0.08),
        0 0.75rem 2rem rgba(32, 33, 40, ${theme.mode === "dark" ? 0.5 : 0.16});
    `;
  }}

  > span:last-child,
  > span:only-child {
    flex: 1 1 auto;
    text-align: center;
    word-break: keep-all;
  }

  /* 왼쪽 아이콘과 같은 폭의 빈 자리를 오른쪽에 두어 글자가 토스트 정가운데 오도록 */
  ${({ $hasIcon }) =>
    $hasIcon &&
    css`
      &::after {
        content: "";
        flex-shrink: 0;
        width: 2.25rem;
      }
    `}
`;

const IconBadge = styled.span<{ $tone: ToastTone }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: ${({ theme }) => theme.Component.Radius.circle};
  background-color: ${({ theme, $tone }) => toneColor(theme, $tone).tint};
  color: ${({ theme, $tone }) => toneColor(theme, $tone).solid};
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
 * 잘 보이도록 아이콘을 상태 색 원 안에 넣고, 오류/경고는 테두리를 상태 색으로 표시합니다. (코드 확장)
 */
export function UIToast({ icon, tone = "Accent", children, ...props }: UIToastProps) {
  return (
    <Root role="status" $tone={tone} $hasIcon={!!icon} {...props}>
      {icon ? (
        <IconBadge $tone={tone} aria-hidden="true">
          <UIIcon name={icon} size={22} />
        </IconBadge>
      ) : null}
      <span>{children}</span>
    </Root>
  );
}
