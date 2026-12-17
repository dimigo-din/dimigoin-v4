import {
  type CSSProperties,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import styled from "styled-components";
import { interaction, typo } from "../../../styles/mixins.ts";

/**
 * DatePicker · TimePicker 가 함께 쓰는 입력칸 아래 팝오버 (내부용)
 */

const GAP = 6;

/** 입력칸 기준 위치 계산(아래 공간이 부족하면 위로) + 바깥 클릭 시 닫기 */
export function useAnchoredPopover(
  open: boolean,
  onClose: () => void,
  anchorRef: RefObject<HTMLElement | null>,
  popoverRef: RefObject<HTMLElement | null>,
): CSSProperties {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  const reposition = useCallback(() => {
    const anchor = anchorRef.current;
    const pop = popoverRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const height = pop?.offsetHeight ?? 0;
    const width = pop?.offsetWidth ?? 0;
    const below = window.innerHeight - rect.bottom;
    const top =
      below < height + GAP && rect.top > height + GAP ? rect.top - height - GAP : rect.bottom + GAP;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    setPosition({ top, left });
  }, [anchorRef, popoverRef]);

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null);
      return;
    }
    reposition();
    // 내용 크기가 바뀌면(예: 시간 열 추가) 다시 계산
    const observer = new ResizeObserver(reposition);
    if (popoverRef.current) observer.observe(popoverRef.current);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [open, reposition, popoverRef]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (anchorRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, onClose, anchorRef, popoverRef]);

  return position
    ? { top: position.top, left: position.left }
    : { top: 0, left: 0, visibility: "hidden" };
}

export const PopoverSurface = styled.div`
  position: fixed;
  z-index: 900;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) => theme.Component.Spacing[400]};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  border: 1px solid ${({ theme }) => theme.Colors.Line.Outline};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  box-shadow: ${({ theme }) => theme.Component.Shadow.floating};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  animation: picker-popover-in 140ms ease-out;

  @keyframes picker-popover-in {
    from {
      opacity: 0;
      transform: translateY(-0.25rem);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/** 입력칸 안의 값 표시 버튼 */
export const PickerTrigger = styled.button`
  flex: 1 1 auto;
  min-width: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Body", "regular")}

  &[data-empty="true"] {
    color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
    font-weight: ${({ theme }) => theme.Font.Body.weight.weak};
  }

  &:disabled {
    cursor: not-allowed;
  }
`;

export const FieldIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  pointer-events: none;
`;

export const PopoverFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
`;

export const PopoverButton = styled.button<{ $primary?: boolean }>`
  ${interaction()}
  height: 2rem;
  padding: 0 ${({ theme }) => theme.Component.Spacing[300]};
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  cursor: pointer;
  ${typo("Callout", "strong")}
  background-color: ${({ theme, $primary }) =>
    $primary ? theme.Colors.Core.Brand.Primary : "transparent"};
  color: ${({ theme, $primary }) =>
    $primary ? theme.Colors.Solid.White : theme.Colors.Content.Standard.Secondary};

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;
