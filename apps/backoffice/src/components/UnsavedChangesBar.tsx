import type { ReactNode } from "react";
import styled, { css } from "styled-components";
import { typo } from "../styles/mixins.ts";
import { UIButton } from "./ui";

/** Figma 화면의 바 안 버튼: 높이 40 · Body/Strong */
const BarButton = styled(UIButton)`
  height: 2.5rem;
  padding: ${({ theme }) => `${theme.Component.Spacing[200]} ${theme.Component.Spacing[300]}`};
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  ${typo("Body", "strong")}
`;

/** 나타나기 · 사라지기 시간 (ms) */
const ENTER_MS = 320;
const EXIT_MS = 200;

const Bar = styled.div<{ $shown: boolean }>`
  position: sticky;
  bottom: 0;
  z-index: 2;
  margin-top: auto;
  /* 그림자가 잘리지 않도록 좌우로 여유를 두고, 그만큼 바깥으로 넓힘 */
  margin-inline: -${({ theme }) => theme.Component.Spacing[400]};
  padding: ${({ theme }) =>
    `${theme.Component.Spacing[300]} ${theme.Component.Spacing[400]} ${theme.Component.Spacing[500]}`};
  pointer-events: none;
  /* 아래로 숨어 있는 바가 스크롤 영역을 늘리지 않도록 바 영역 밖은 잘라냄 */
  overflow: hidden;
  overflow: clip;

  /* 바 뒤로 내용이 비치지 않도록 깔리는 그라데이션. 바와 함께 서서히 나타남 */
  &::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    background: linear-gradient(
      to bottom,
      transparent,
      ${({ theme }) => theme.Colors.Background.Standard.Secondary} 1.5rem
    );
    opacity: ${({ $shown }) => ($shown ? 1 : 0)};
    transition: opacity ${({ $shown }) => ($shown ? ENTER_MS : EXIT_MS)}ms ease;
  }
`;

const Inner = styled.div<{ $shown: boolean }>`
  pointer-events: auto;
  will-change: transform, opacity;
  ${({ $shown }) =>
    $shown
      ? css`
          transform: translateY(0) scale(1);
          opacity: 1;
          /* 살짝 튕기며 올라옴 */
          transition:
            transform ${ENTER_MS}ms cubic-bezier(0.34, 1.4, 0.64, 1),
            opacity ${ENTER_MS * 0.6}ms ease-out;
        `
      : css`
          transform: translateY(calc(100% + 2.5rem)) scale(0.98);
          opacity: 0;
          /* 숨어 있는 동안에는 클릭 · 포커스되지 않게 (사라지는 애니메이션이 끝난 뒤 숨김) */
          pointer-events: none;
          visibility: hidden;
          transition:
            transform ${EXIT_MS}ms cubic-bezier(0.4, 0, 1, 1),
            opacity ${EXIT_MS}ms ease-in,
            visibility 0s linear ${EXIT_MS}ms;
        `}

  @media (prefers-reduced-motion: reduce) {
    transform: none;
    transition: opacity 120ms linear;
  }

  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) =>
    `${theme.Component.Spacing[300]} ${theme.Component.Spacing[300]} ${theme.Component.Spacing[300]} ${theme.Component.Spacing[500]}`};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  border: 1px solid ${({ theme }) => theme.Colors.Line.Outline};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  box-shadow: ${({ theme }) => theme.Component.Shadow.floating};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Body", "regular")}

  > span {
    flex: 1 1 auto;
    min-width: 0;
  }
`;

interface UnsavedChangesBarProps {
  /** 표시 여부. 숨겨도 자리는 유지해 나타날 때 레이아웃이 밀리지 않습니다. */
  visible: boolean;
  message: ReactNode;
  revertLabel?: string;
  saveLabel?: string;
  saving?: boolean;
  onRevert: () => void;
  onSave: () => void;
}

/**
 * 편집 영역 하단에 붙는 "저장하지 않은 변경사항" 바.
 * 스크롤 영역의 마지막 자식으로 두면 하단에 고정됩니다.
 */
export default function UnsavedChangesBar({
  visible,
  message,
  revertLabel = "되돌리기",
  saveLabel = "변경사항 저장",
  saving = false,
  onRevert,
  onSave,
}: UnsavedChangesBarProps) {
  // 항상 렌더링해 두고 visible 로 나타나기/사라지기만 전환 (자리 유지 → 스크롤바 흔들림 없음)
  return (
    <Bar $shown={visible}>
      <Inner role="status" $shown={visible} aria-hidden={!visible || undefined}>
        <span>{message}</span>
        <BarButton
          size="Medium"
          tone="Grayscale"
          variant="Secondary"
          onClick={onRevert}
          disabled={saving}
        >
          {revertLabel}
        </BarButton>
        <BarButton size="Medium" leadingIcon="check" onClick={onSave} disabled={saving}>
          {saveLabel}
        </BarButton>
      </Inner>
    </Bar>
  );
}
