import type { CSSProperties } from "react";
import styled from "styled-components";
import type { IconName } from "../atoms/Icon.tsx";
import { UISegment } from "../atoms/Segment.tsx";

export interface SegmentedItem<V extends string = string> {
  label: string;
  value: V;
  leadingIcon?: IconName;
  disabled?: boolean;
}

export interface UISegmentedControlProps<V extends string = string> {
  items: SegmentedItem<V>[];
  value: V;
  onChange?: (value: V) => void;
  /** 컨테이너 너비를 부모에 맞춥니다. false면 내용 너비 */
  fullWidth?: boolean;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

const Root = styled.div<{ $fullWidth: boolean }>`
  display: ${({ $fullWidth }) => ($fullWidth ? "flex" : "inline-flex")};
  width: ${({ $fullWidth }) => ($fullWidth ? "100%" : "auto")};
  max-width: 100%;
  gap: ${({ theme }) => theme.Component.Spacing[100]};
  padding: ${({ theme }) => theme.Component.Spacing[100]};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Components.Translucent.Secondary};
  overflow-x: auto;

  > * {
    flex: ${({ $fullWidth }) => ($fullWidth ? "1 1 0" : "0 0 auto")};
  }
`;

/**
 * Molecule / Control/SegmentedControl (Double · Triple · Quadruple · Septuple)
 * @figma-node 3337:1274
 *
 * Figma 프레임의 바깥 여백(16px)은 레이아웃 책임으로 보고 포함하지 않습니다.
 */
export function UISegmentedControl<V extends string = string>({
  items,
  value,
  onChange,
  fullWidth = true,
  className,
  style,
  ...rest
}: UISegmentedControlProps<V>) {
  return (
    <Root role="tablist" $fullWidth={fullWidth} className={className} style={style} {...rest}>
      {items.map((item) => (
        <UISegment
          key={item.value}
          active={item.value === value}
          leadingIcon={item.leadingIcon}
          disabled={item.disabled}
          onClick={() => onChange?.(item.value)}
        >
          {item.label}
        </UISegment>
      ))}
    </Root>
  );
}
