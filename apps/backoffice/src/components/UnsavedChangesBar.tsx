import type { ReactNode } from "react";
import styled from "styled-components";
import { typo } from "../styles/mixins.ts";
import { UIButton } from "./ui";

const Bar = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 2;
  margin-top: auto;
  padding: ${({ theme }) => `${theme.Component.Spacing[300]} 0 ${theme.Component.Spacing[500]}`};
  background: linear-gradient(
    to bottom,
    transparent,
    ${({ theme }) => theme.Colors.Background.Standard.Secondary} 24px
  );
`;

const Inner = styled.div`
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
  ${typo("Callout", "regular")}

  > span {
    flex: 1 1 auto;
    min-width: 0;
  }
`;

interface UnsavedChangesBarProps {
  /** 표시 여부. false 면 자리만 차지하지 않고 사라집니다. */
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
  return (
    <Bar>
      {visible ? (
        <Inner role="status">
          <span>{message}</span>
          <UIButton
            size="Small"
            tone="Grayscale"
            variant="Secondary"
            onClick={onRevert}
            disabled={saving}
          >
            {revertLabel}
          </UIButton>
          <UIButton size="Small" leadingIcon="check" onClick={onSave} disabled={saving}>
            {saveLabel}
          </UIButton>
        </Inner>
      ) : null}
    </Bar>
  );
}
