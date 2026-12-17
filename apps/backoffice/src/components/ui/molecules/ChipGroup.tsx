import styled from "styled-components";
import { type ChipTone, UIChip } from "../atoms/Chip.tsx";

export interface ChipItem<V extends string = string> {
  label: string;
  value: V;
  disabled?: boolean;
}

export interface UIChipGroupProps<V extends string = string> {
  items: ChipItem<V>[];
  value: V;
  onChange?: (value: V) => void;
  tone?: ChipTone;
  /** 한 줄 칸 수. 기본: 항목 수 (좁은 패널에서는 자동으로 절반) */
  columns?: number;
  "aria-label"?: string;
  className?: string;
}

const Wrap = styled.div`
  width: 100%;
  container-type: inline-size;
`;

const Root = styled.div<{ $columns: number; $narrowColumns: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $columns }) => $columns}, minmax(0, 1fr));
  gap: ${({ theme }) => theme.Component.Spacing[150]};

  /* 좁은 패널에서는 줄 수를 늘리되 칸 폭은 균등하게 유지 */
  @container (max-width: 22.5rem) {
    grid-template-columns: repeat(${({ $narrowColumns }) => $narrowColumns}, minmax(0, 1fr));
  }

  > button {
    width: 100%;
    min-width: 0;
  }

  > button > span,
  > button {
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

/**
 * Atom / Chip 을 단일 선택 그룹으로 묶은 필터 (Figma에 없는 코드 확장)
 * @figma-node 534:1678
 *
 * SegmentedControl 은 한 줄 고정이라 "1학년 (12건)" 처럼 긴 레이블이 좁은 패널에서 잘립니다.
 * 이 컴포넌트는 칩을 균등 그리드로 배치해 행을 꽉 채우고,
 * 패널이 좁으면(360px 이하) 2줄로 나눠 칸 폭을 유지합니다. (예: 4개 → 2×2)
 */
export function UIChipGroup<V extends string = string>({
  items,
  value,
  onChange,
  tone = "Grayscale",
  columns,
  className,
  ...rest
}: UIChipGroupProps<V>) {
  const cols = columns ?? items.length;
  const narrow = cols > 3 ? Math.ceil(cols / 2) : cols;
  return (
    <Wrap className={className}>
      <Root role="radiogroup" $columns={cols} $narrowColumns={narrow} {...rest}>
        {items.map((item) => {
          const selected = item.value === value;
          return (
            <UIChip
              key={item.value}
              role="radio"
              aria-checked={selected}
              tone={tone}
              selected={selected}
              disabled={item.disabled}
              onClick={() => onChange?.(item.value)}
            >
              {item.label}
            </UIChip>
          );
        })}
      </Root>
    </Wrap>
  );
}
