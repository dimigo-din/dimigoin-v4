import styled, { css } from "styled-components";
import { interaction, typo } from "../styles/mixins.ts";
import { UIIcon } from "./ui";

const Root = styled.button<{ $checked: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  min-height: 1.75rem;
  padding: 0.125rem 0.25rem;
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[200]};
  background: transparent;
  white-space: nowrap;
  cursor: pointer;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${({ $checked }) => typo("Callout", $checked ? "regular" : "weak")}
  ${interaction()}
`;

/** Atom / Control `Type=CheckFill` 의 시각 표현 */
const Box = styled.span<{ $checked: boolean }>`
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.Component.Radius[100]};
  transition: background-color 140ms ease;
  ${({ theme, $checked }) =>
    $checked
      ? css`
          background-color: ${theme.Colors.Core.Brand.Primary};
          color: ${theme.Colors.Solid.White};
        `
      : css`
          box-shadow: inset 0 0 0 1px ${theme.Colors.Line.Outline};
          background-color: ${theme.Colors.Components.Fill.Standard.Primary};
          color: transparent;
        `}
`;

/**
 * 라벨이 붙은 체크박스. (Atom / Control `CheckFill` + 텍스트)
 * `canceled` 는 기존 호출부와의 호환을 위한 이름으로, 체크 여부를 뜻합니다.
 */
function CheckBox({
  text,
  canceled,
  onClick,
}: {
  text: string;
  canceled: boolean;
  onClick: () => void;
}) {
  return (
    <Root
      type="button"
      role="checkbox"
      aria-checked={canceled}
      $checked={canceled}
      onClick={onClick}
    >
      <Box $checked={canceled}>
        <UIIcon name="check" size={16} />
      </Box>
      {text}
    </Root>
  );
}

export default CheckBox;
