import type { ReactNode } from "react";
import styled from "styled-components";
import { mobile } from "../../../styles/media.ts";
import { UIOption } from "../atoms/Option.tsx";

export interface OptionItem<V extends string = string> {
  label: ReactNode;
  value: V;
  subLabel?: ReactNode;
  disabled?: boolean;
}

export interface UIOptionPickerProps<V extends string = string> {
  items: OptionItem<V>[];
  value: V | null;
  onChange?: (value: V) => void;
  /** 한 줄에 놓을 Option 수. Figma: Double(2) · Triple(3) · Quadruple(2×2) · Sextuple(3×2) */
  columns?: number;
  className?: string;
}

const Root = styled.div<{ $columns: number }>`
  width: 100%;
  display: grid;
  grid-template-columns: repeat(${({ $columns }) => $columns}, minmax(0, 1fr));
  gap: ${({ theme }) => theme.Component.Spacing[200]};

  ${mobile} {
    grid-template-columns: repeat(${({ $columns }) => Math.min($columns, 2)}, minmax(0, 1fr));
  }
`;

/**
 * Molecule / Control/OptionPicker
 * @figma-node 3337:1340
 */
export function UIOptionPicker<V extends string = string>({
  items,
  value,
  onChange,
  columns = 3,
  className,
}: UIOptionPickerProps<V>) {
  return (
    <Root $columns={columns} className={className}>
      {items.map((item) => (
        <UIOption
          key={item.value}
          active={item.value === value}
          label={item.label}
          subLabel={item.subLabel}
          disabled={item.disabled}
          onClick={() => onChange?.(item.value)}
        />
      ))}
    </Root>
  );
}
