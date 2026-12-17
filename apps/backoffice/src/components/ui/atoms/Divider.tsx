import type { HTMLAttributes } from "react";
import styled from "styled-components";

export type DividerSize = "Large" | "Medium" | "Small";

const height: Record<DividerSize, string> = { Large: "0.5rem", Medium: "0.25rem", Small: "1px" };

const Root = styled.hr<{ $size: DividerSize; $vertical: boolean }>`
  flex-shrink: 0;
  border: 0;
  margin: 0;
  background-color: ${({ theme }) => theme.Colors.Line.Divider};
  ${({ $size, $vertical }) =>
    $vertical
      ? `width: ${height[$size]}; align-self: stretch;`
      : `width: 100%; height: ${height[$size]};`}
`;

interface UIDividerProps extends HTMLAttributes<HTMLHRElement> {
  size?: DividerSize;
  /** 세로 구분선 (Figma에는 없는 코드 확장) */
  vertical?: boolean;
}

/**
 * Atom / Divider
 * @figma-node 534:1701
 */
export function UIDivider({ size = "Small", vertical = false, ...props }: UIDividerProps) {
  return (
    <Root
      $size={size}
      $vertical={vertical}
      aria-orientation={vertical ? "vertical" : undefined}
      {...props}
    />
  );
}
