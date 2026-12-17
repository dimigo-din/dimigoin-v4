import {
  type CSSProperties,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import styled, { css } from "styled-components";
import { interaction, typo } from "../../../styles/mixins.ts";
import { rem } from "../../../styles/units.ts";
import { type IconName, UIIcon } from "../atoms/Icon.tsx";
import { InputFrame } from "../atoms/Input.tsx";
import {
  FieldIcon,
  PickerTrigger,
  PopoverButton,
  PopoverFooter,
  PopoverSurface,
  useAnchoredPopover,
} from "./Popover.tsx";

/**
 * 시간 선택 (브라우저 기본 time 입력 대체)
 * 값 형식은 네이티브 input 과 같습니다: "HH:mm"
 */

const pad = (n: number) => String(n).padStart(2, "0");

const HOURS = Array.from({ length: 24 }, (_, h) => h);

export const minuteList = (step: number, current?: number | null) => {
  const s = Math.max(1, Math.min(30, step));
  const list = Array.from({ length: Math.ceil(60 / s) }, (_, i) => i * s);
  if (current != null && !list.includes(current)) list.push(current);
  return list.sort((a, b) => a - b);
};

// ─── 시 · 분 목록 (DatePicker 에서도 사용) ───────────────────────────────────

const Columns = styled.div<{ $height?: number }>`
  display: flex;
  gap: ${({ theme }) => theme.Component.Spacing[100]};
  ${({ $height }) => ($height ? `height: ${rem($height)};` : "")}
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  width: 4rem;
  min-height: 0;
`;

const ColumnTitle = styled.span`
  flex-shrink: 0;
  text-align: center;
  padding-bottom: ${({ theme }) => theme.Component.Spacing[200]};
  color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  ${typo("Footnote", "regular")}
`;

const List = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  padding: 0 0.125rem;
  position: relative;
`;

const Item = styled.button<{ $selected: boolean }>`
  ${interaction()}
  flex-shrink: 0;
  height: 2.25rem;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  background: transparent;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  cursor: pointer;
  font-variant-numeric: tabular-nums;
  ${typo("Callout", "regular")}

  ${({ theme, $selected }) =>
    $selected &&
    css`
      background-color: ${theme.Colors.Core.Brand.Primary};
      color: ${theme.Colors.Solid.White};
      font-weight: ${theme.Font.Callout.weight.strong};
    `}

  &:focus-visible {
    box-shadow: inset 0 0 0 0.125rem ${({ theme }) => theme.Colors.Core.Brand.Secondary};
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

/** 목록 안에서만 스크롤해 선택 항목을 가운데로 (페이지는 움직이지 않음) */
const centerSelected = (list: HTMLElement | null, smooth: boolean) => {
  const item = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
  if (!list || !item) return;
  const top = item.offsetTop - list.clientHeight / 2 + item.offsetHeight / 2;
  list.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
};

interface TimeColumnsProps {
  hour: number | null;
  minute: number | null;
  minuteStep?: number;
  disabled?: boolean;
  /** 고정 높이(px). 생략하면 부모가 높이를 정함 */
  height?: number;
  onChange: (hour: number, minute: number) => void;
}

export function TimeColumns({
  hour,
  minute,
  minuteStep = 5,
  disabled = false,
  height,
  onChange,
}: TimeColumnsProps) {
  const hourRef = useRef<HTMLDivElement>(null);
  const minuteRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  const minutes = useMemo(() => minuteList(minuteStep, minute), [minuteStep, minute]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: 값이 바뀔 때마다 선택 항목으로 스크롤
  useEffect(() => {
    centerSelected(hourRef.current, mounted.current);
    centerSelected(minuteRef.current, mounted.current);
    mounted.current = true;
  }, [hour, minute]);

  const onListKey =
    (values: number[], current: number | null, set: (v: number) => void) =>
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      e.preventDefault();
      const listEl = e.currentTarget;
      const idx = current == null ? -1 : values.indexOf(current);
      const next = values[(idx + (e.key === "ArrowDown" ? 1 : -1) + values.length) % values.length];
      set(next);
      requestAnimationFrame(() => {
        listEl.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
      });
    };

  const setHour = (h: number) => onChange(h, minute ?? 0);
  const setMinute = (m: number) => onChange(hour ?? 0, m);

  return (
    <Columns $height={height}>
      <Column>
        <ColumnTitle aria-hidden="true">시</ColumnTitle>
        <List
          ref={hourRef}
          role="group"
          aria-label="시"
          onKeyDown={onListKey(HOURS, hour, setHour)}
        >
          {HOURS.map((h) => (
            <Item
              key={h}
              type="button"
              $selected={h === hour}
              aria-pressed={h === hour}
              tabIndex={h === (hour ?? 0) ? 0 : -1}
              disabled={disabled}
              onClick={() => setHour(h)}
            >
              {pad(h)}
            </Item>
          ))}
        </List>
      </Column>
      <Column>
        <ColumnTitle aria-hidden="true">분</ColumnTitle>
        <List
          ref={minuteRef}
          role="group"
          aria-label="분"
          onKeyDown={onListKey(minutes, minute, setMinute)}
        >
          {minutes.map((m) => (
            <Item
              key={m}
              type="button"
              $selected={m === minute}
              aria-pressed={m === minute}
              tabIndex={m === (minute ?? 0) ? 0 : -1}
              disabled={disabled}
              onClick={() => setMinute(m)}
            >
              {pad(m)}
            </Item>
          ))}
        </List>
      </Column>
    </Columns>
  );
}

// ─── 입력칸 ──────────────────────────────────────────────────────────────────

const parseHM = (value: string) => {
  const match = value.match(/^(\d{2}):(\d{2})/);
  return match ? { h: Number(match[1]), m: Number(match[2]) } : null;
};

export interface UITimeInputProps {
  /** "HH:mm". 빈 문자열이면 미선택 */
  value: string;
  onChange: (value: string) => void;
  /** 분 단위 (기본 5분) */
  minuteStep?: number;
  placeholder?: string;
  leadingIcon?: IconName;
  error?: boolean;
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Molecule / TimePicker — 입력칸을 누르면 시 · 분 목록이 열립니다.
 */
export function UITimeInput({
  value,
  onChange,
  minuteStep = 5,
  placeholder = "시간을 선택하세요",
  leadingIcon = "schedule",
  error = false,
  disabled = false,
  id,
  "aria-label": ariaLabel,
  className,
  style,
}: UITimeInputProps) {
  const time = parseHM(value);
  const [open, setOpen] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const dialogId = useId();

  const dismiss = useCallback(() => setOpen(false), []);
  const position = useAnchoredPopover(open, dismiss, frameRef, popoverRef);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const display = time ? `${pad(time.h)}:${pad(time.m)}` : "";

  return (
    <InputFrame
      ref={frameRef}
      $error={error}
      $disabled={disabled}
      className={className}
      style={style}
    >
      {leadingIcon ? (
        <FieldIcon>
          <UIIcon name={leadingIcon} />
        </FieldIcon>
      ) : null}
      <PickerTrigger
        ref={triggerRef}
        type="button"
        id={id}
        disabled={disabled}
        data-empty={!display}
        aria-label={ariaLabel ? `${ariaLabel}${display ? `, ${display}` : ""}` : undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-invalid={error || undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {display || placeholder}
      </PickerTrigger>
      <FieldIcon>
        <UIIcon name={open ? "keyboard_arrow_up" : "keyboard_arrow_down"} />
      </FieldIcon>

      {open
        ? createPortal(
            <PopoverSurface
              ref={popoverRef}
              id={dialogId}
              role="dialog"
              aria-label={ariaLabel ? `${ariaLabel} 선택` : "시간 선택"}
              style={position}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.stopPropagation();
                  close();
                }
              }}
            >
              <TimeColumns
                hour={time?.h ?? null}
                minute={time?.m ?? null}
                minuteStep={minuteStep}
                height={240}
                onChange={(h, m) => onChange(`${pad(h)}:${pad(m)}`)}
              />
              <PopoverFooter>
                <PopoverButton
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    const step = Math.max(1, minuteStep);
                    const m = Math.floor(now.getMinutes() / step) * step;
                    onChange(`${pad(now.getHours())}:${pad(m)}`);
                  }}
                >
                  지금
                </PopoverButton>
                <PopoverButton type="button" $primary onClick={close}>
                  완료
                </PopoverButton>
              </PopoverFooter>
            </PopoverSurface>,
            document.body,
          )
        : null}
    </InputFrame>
  );
}
