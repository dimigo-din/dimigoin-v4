import {
  type CSSProperties,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import styled, { css } from "styled-components";
import { interaction, typo } from "../../../styles/mixins.ts";
import { type IconName, UIIcon } from "../atoms/Icon.tsx";
import { InputFrame } from "../atoms/Input.tsx";

/**
 * 날짜 / 날짜·시간 선택 (브라우저 기본 달력 대체)
 * @figma-node 24:5131 (페이지 디자인 · 잔류 일정 추가 > Calendar Picker)
 *
 * 값 형식은 네이티브 input 과 같습니다.
 * - type="date"           → "YYYY-MM-DD"
 * - type="datetime-local" → "YYYY-MM-DDTHH:mm"
 */

// ─── 날짜 유틸 (로컬 시간대, 문자열 기준) ─────────────────────────────────────

type YMD = { y: number; m: number; d: number }; // m: 1~12

const pad = (n: number) => String(n).padStart(2, "0");
const toKey = ({ y, m, d }: YMD) => `${y}-${pad(m)}-${pad(d)}`;

const parseKey = (key: string | undefined | null): YMD | null => {
  const match = key?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
};

const parseTime = (value: string) => {
  const match = value.match(/T(\d{2}):(\d{2})/);
  return match ? { h: Number(match[1]), min: Number(match[2]) } : null;
};

const fromDate = (date: Date): YMD => ({
  y: date.getFullYear(),
  m: date.getMonth() + 1,
  d: date.getDate(),
});

const addDays = (ymd: YMD, days: number) => fromDate(new Date(ymd.y, ymd.m - 1, ymd.d + days));

const daysInMonth = (y: number, m: number) => new Date(y, m, 0).getDate();

const HOURS = Array.from({ length: 24 }, (_, h) => h);
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const formatDisplay = (value: string, withTime: boolean) => {
  const date = parseKey(value);
  if (!date) return "";
  const weekday = WEEKDAYS[new Date(date.y, date.m - 1, date.d).getDay()];
  const text = `${date.y}.${pad(date.m)}.${pad(date.d)} (${weekday})`;
  if (!withTime) return text;
  const time = parseTime(value);
  return time ? `${text} ${pad(time.h)}:${pad(time.min)}` : text;
};

// ─── 스타일 ───────────────────────────────────────────────────────────────────

const Trigger = styled.button`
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

const FieldIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  pointer-events: none;
`;

const Popover = styled.div`
  position: fixed;
  z-index: 900;
  width: 300px;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) => theme.Component.Spacing[400]};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  border: 1px solid ${({ theme }) => theme.Colors.Line.Outline};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  box-shadow: ${({ theme }) => theme.Component.Shadow.floating};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  animation: datepicker-in 140ms ease-out;

  @keyframes datepicker-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
`;

const HeaderSelects = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
`;

const HeaderSelectWrap = styled.label`
  position: relative;
  display: inline-flex;
  align-items: center;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};

  > span {
    position: absolute;
    right: 0;
    display: inline-flex;
    pointer-events: none;
    color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  }
`;

const HeaderSelect = styled.select`
  appearance: none;
  padding: 2px 18px 2px 4px;
  margin-left: -4px;
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[100]};
  background: transparent;
  color: inherit;
  cursor: pointer;
  ${typo("Callout", "strong")}

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.Colors.Core.Brand.Secondary};
  }

  option {
    color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
    background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  }
`;

const NavButtons = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.Component.Spacing[100]};
`;

const NavButton = styled.button`
  ${interaction()}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  background: transparent;
  color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
  cursor: pointer;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  row-gap: 2px;
`;

const Weekday = styled.span`
  text-align: center;
  padding-bottom: ${({ theme }) => theme.Component.Spacing[200]};
  color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  ${typo("Footnote", "regular")}
`;

type RangePart = "none" | "start" | "middle" | "end";

const Cell = styled.div<{ $range: RangePart }>`
  display: flex;
  justify-content: center;

  ${({ theme, $range }) => {
    const tint = theme.Colors.Core.Brand.Tertiary;
    if ($range === "middle") return css`background-color: ${tint};`;
    if ($range === "start")
      return css`background: linear-gradient(to right, transparent 50%, ${tint} 50%);`;
    if ($range === "end")
      return css`background: linear-gradient(to left, transparent 50%, ${tint} 50%);`;
    return "";
  }}
`;

const Day = styled.button<{ $selected: boolean; $anchor: boolean; $today: boolean }>`
  ${interaction()}
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  background: transparent;
  color: ${({ theme, $today }) =>
    $today ? theme.Colors.Core.Brand.Primary : theme.Colors.Content.Standard.Primary};
  cursor: pointer;
  ${typo("Callout", "regular")}

  ${({ $today }) =>
    $today &&
    css`
      font-weight: ${({ theme }) => theme.Font.Callout.weight.strong};
    `}

  ${({ theme, $anchor }) =>
    $anchor &&
    css`
      background-color: ${theme.Colors.Core.Brand.Secondary};
      color: ${theme.Colors.Solid.White};
    `}

  ${({ theme, $selected }) =>
    $selected &&
    css`
      background-color: ${theme.Colors.Core.Brand.Primary};
      color: ${theme.Colors.Solid.White};
      font-weight: ${theme.Font.Callout.weight.strong};
    `}

  &:focus-visible {
    box-shadow: 0 0 0 2px ${({ theme }) => theme.Colors.Core.Brand.Secondary};
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

const TimeRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding-top: ${({ theme }) => theme.Component.Spacing[300]};
  border-top: 1px solid ${({ theme }) => theme.Colors.Line.Divider};

  > span {
    margin-right: auto;
    color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
    ${typo("Callout", "regular")}
  }
`;

const TimeSelect = styled.select`
  appearance: none;
  height: 36px;
  padding: 0 ${({ theme }) => theme.Component.Spacing[300]};
  border: 1px solid ${({ theme }) => theme.Colors.Line.Outline};
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Secondary};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  cursor: pointer;
  text-align: center;
  ${typo("Callout", "regular")}

  &:focus-visible {
    outline: none;
    border-color: ${({ theme }) => theme.Colors.Core.Brand.Primary};
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

const Footer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const FooterButton = styled.button<{ $primary?: boolean }>`
  ${interaction()}
  height: 32px;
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

// ─── 컴포넌트 ─────────────────────────────────────────────────────────────────

export interface UIDateInputProps {
  type?: "date" | "datetime-local";
  /** "YYYY-MM-DD" 또는 "YYYY-MM-DDTHH:mm". 빈 문자열이면 미선택 */
  value: string;
  onChange: (value: string) => void;
  /** 선택 가능한 최소/최대 날짜 (날짜 부분만 비교) */
  min?: string;
  max?: string;
  /** 기간 입력의 다른 쪽 끝. 달력에 기간을 이어서 표시합니다. */
  rangeStart?: string;
  rangeEnd?: string;
  /** datetime-local 의 분 단위 (기본 5분) */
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

const POPOVER_GAP = 6;

/**
 * Molecule / DatePicker — 입력칸을 누르면 아래에 달력이 열립니다.
 */
export function UIDateInput({
  type = "date",
  value,
  onChange,
  min,
  max,
  rangeStart,
  rangeEnd,
  minuteStep = 5,
  placeholder,
  leadingIcon = "calendar_today",
  error = false,
  disabled = false,
  id,
  "aria-label": ariaLabel,
  className,
  style,
}: UIDateInputProps) {
  const withTime = type === "datetime-local";
  const selected = parseKey(value);
  const time = parseTime(value);
  const minDate = parseKey(min);
  const maxDate = parseKey(max);
  const today = fromDate(new Date());

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<{ y: number; m: number }>(() => selected ?? today);
  const [focused, setFocused] = useState<YMD>(() => selected ?? today);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  const frameRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const focusGridOnOpen = useRef(false);
  const dialogId = useId();

  const isDisabledDay = useCallback(
    (ymd: YMD) => {
      const key = toKey(ymd);
      return (!!minDate && key < toKey(minDate)) || (!!maxDate && key > toKey(maxDate));
    },
    [minDate, maxDate],
  );

  const openPicker = () => {
    if (disabled) return;
    const base = selected ?? parseKey(rangeStart) ?? parseKey(rangeEnd) ?? today;
    setView({ y: base.y, m: base.m });
    setFocused(base);
    setOpen(true);
  };

  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  // 위치 계산: 아래 공간이 부족하면 위로 펼침
  const reposition = useCallback(() => {
    const frame = frameRef.current;
    const pop = popoverRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const height = pop?.offsetHeight ?? 0;
    const width = pop?.offsetWidth ?? 300;
    const below = window.innerHeight - rect.bottom;
    const top =
      below < height + POPOVER_GAP && rect.top > height + POPOVER_GAP
        ? rect.top - height - POPOVER_GAP
        : rect.bottom + POPOVER_GAP;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    setPosition({ top, left });
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null);
      return;
    }
    reposition();
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [open, reposition]);

  // 바깥 클릭 시 닫기
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (frameRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // 키보드 이동 시 해당 날짜에 포커스
  useEffect(() => {
    if (!open || !focusGridOnOpen.current) return;
    const button = gridRef.current?.querySelector<HTMLButtonElement>(
      `[data-date="${toKey(focused)}"]`,
    );
    button?.focus();
  }, [open, focused]);

  const emit = (date: YMD, h?: number, m?: number) => {
    if (!withTime) {
      onChange(toKey(date));
      return;
    }
    const hour = h ?? time?.h ?? 0;
    const minute = m ?? time?.min ?? 0;
    onChange(`${toKey(date)}T${pad(hour)}:${pad(minute)}`);
  };

  const pick = (date: YMD) => {
    if (isDisabledDay(date)) return;
    emit(date);
    setFocused(date);
    if (!withTime) close();
  };

  const moveFocus = (next: YMD) => {
    focusGridOnOpen.current = true;
    setFocused(next);
    if (next.y !== view.y || next.m !== view.m) setView({ y: next.y, m: next.m });
  };

  const onGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const delta: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    if (e.key in delta) {
      e.preventDefault();
      moveFocus(addDays(focused, delta[e.key]));
    } else if (e.key === "Home") {
      e.preventDefault();
      moveFocus(addDays(focused, -new Date(focused.y, focused.m - 1, focused.d).getDay()));
    } else if (e.key === "End") {
      e.preventDefault();
      moveFocus(addDays(focused, 6 - new Date(focused.y, focused.m - 1, focused.d).getDay()));
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      const dir = e.key === "PageUp" ? -1 : 1;
      const target = new Date(focused.y, focused.m - 1 + dir, 1);
      const y = target.getFullYear();
      const m = target.getMonth() + 1;
      moveFocus({ y, m, d: Math.min(focused.d, daysInMonth(y, m)) });
    }
  };

  const onPopoverKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
    }
  };

  const shiftMonth = (dir: number) => {
    const target = new Date(view.y, view.m - 1 + dir, 1);
    setView({ y: target.getFullYear(), m: target.getMonth() + 1 });
  };

  // 달력 칸 (앞쪽 빈칸 포함)
  const cells = useMemo(() => {
    const total = daysInMonth(view.y, view.m);
    return Array.from({ length: total }, (_, i) => ({ y: view.y, m: view.m, d: i + 1 }));
  }, [view]);
  /** 1일이 시작하는 요일 칸 (앞쪽 빈칸 대신 grid-column 으로 밀어냄) */
  const firstColumn = new Date(view.y, view.m - 1, 1).getDay() + 1;

  // 기간 표시: 이 입력값과 다른 쪽 끝
  const otherEnd = parseKey(rangeStart) ?? parseKey(rangeEnd);
  const rangeKeys = (() => {
    if (!selected || !otherEnd) return null;
    const a = toKey(selected);
    const b = toKey(otherEnd);
    return a <= b ? [a, b] : [b, a];
  })();

  const rangePart = (key: string): RangePart => {
    if (!rangeKeys || rangeKeys[0] === rangeKeys[1]) return "none";
    if (key === rangeKeys[0]) return "start";
    if (key === rangeKeys[1]) return "end";
    if (key > rangeKeys[0] && key < rangeKeys[1]) return "middle";
    return "none";
  };

  const yearOptions = useMemo(() => {
    const from = Math.min(minDate?.y ?? today.y - 5, view.y);
    const to = Math.max(maxDate?.y ?? today.y + 5, view.y);
    return Array.from({ length: to - from + 1 }, (_, i) => from + i);
  }, [minDate?.y, maxDate?.y, today.y, view.y]);

  const minuteOptions = useMemo(() => {
    const step = Math.max(1, Math.min(30, minuteStep));
    const list = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
    if (time && !list.includes(time.min)) list.push(time.min);
    return list.sort((a, b) => a - b);
  }, [minuteStep, time]);

  const display = formatDisplay(value, withTime);
  const emptyText = placeholder ?? (withTime ? "날짜와 시간을 선택하세요" : "날짜를 선택하세요");
  const selectedKey = selected ? toKey(selected) : null;
  const otherKey = otherEnd ? toKey(otherEnd) : null;
  const todayKey = toKey(today);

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
      <Trigger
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
        onClick={(e) => {
          // 키보드(Enter/Space)로 열면 detail === 0 → 바로 날짜로 포커스 이동
          focusGridOnOpen.current = e.detail === 0;
          if (open) close(false);
          else openPicker();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            focusGridOnOpen.current = true;
            openPicker();
          }
        }}
      >
        {display || emptyText}
      </Trigger>
      <FieldIcon>
        <UIIcon name={open ? "keyboard_arrow_up" : "keyboard_arrow_down"} />
      </FieldIcon>

      {open
        ? createPortal(
            <Popover
              ref={popoverRef}
              id={dialogId}
              role="dialog"
              aria-label={ariaLabel ? `${ariaLabel} 선택` : "날짜 선택"}
              onKeyDown={onPopoverKeyDown}
              style={
                position
                  ? { top: position.top, left: position.left }
                  : { top: 0, left: 0, visibility: "hidden" }
              }
            >
              <Header>
                <HeaderSelects>
                  <HeaderSelectWrap>
                    <HeaderSelect
                      aria-label="연도"
                      value={view.y}
                      onChange={(e) => setView((v) => ({ ...v, y: Number(e.target.value) }))}
                    >
                      {yearOptions.map((y) => (
                        <option key={y} value={y}>
                          {y}년
                        </option>
                      ))}
                    </HeaderSelect>
                    <span>
                      <UIIcon name="keyboard_arrow_down" size={16} />
                    </span>
                  </HeaderSelectWrap>
                  <HeaderSelectWrap>
                    <HeaderSelect
                      aria-label="월"
                      value={view.m}
                      onChange={(e) => setView((v) => ({ ...v, m: Number(e.target.value) }))}
                    >
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                        <option key={m} value={m}>
                          {m}월
                        </option>
                      ))}
                    </HeaderSelect>
                    <span>
                      <UIIcon name="keyboard_arrow_down" size={16} />
                    </span>
                  </HeaderSelectWrap>
                </HeaderSelects>
                <NavButtons>
                  <NavButton type="button" aria-label="이전 달" onClick={() => shiftMonth(-1)}>
                    <UIIcon name="arrow_back_ios" size={16} />
                  </NavButton>
                  <NavButton type="button" aria-label="다음 달" onClick={() => shiftMonth(1)}>
                    <UIIcon name="arrow_forward_ios" size={16} />
                  </NavButton>
                </NavButtons>
              </Header>

              <Grid
                ref={gridRef}
                role="group"
                aria-label={`${view.y}년 ${view.m}월`}
                onKeyDown={onGridKeyDown}
              >
                {WEEKDAYS.map((w) => (
                  <Weekday key={w} aria-hidden="true">
                    {w}
                  </Weekday>
                ))}
                {cells.map((cell) => {
                  const key = toKey(cell);
                  const isFocusTarget =
                    focused.y === cell.y && focused.m === cell.m && focused.d === cell.d;
                  const inView = focused.y === view.y && focused.m === view.m;
                  return (
                    <Cell
                      key={key}
                      $range={rangePart(key)}
                      style={cell.d === 1 ? { gridColumnStart: firstColumn } : undefined}
                    >
                      <Day
                        type="button"
                        data-date={key}
                        $selected={key === selectedKey}
                        $anchor={key === otherKey && key !== selectedKey}
                        $today={key === todayKey}
                        disabled={isDisabledDay(cell)}
                        aria-pressed={key === selectedKey}
                        aria-current={key === todayKey ? "date" : undefined}
                        aria-label={`${cell.y}년 ${cell.m}월 ${cell.d}일`}
                        tabIndex={isFocusTarget || (!inView && cell.d === 1) ? 0 : -1}
                        onClick={() => pick(cell)}
                      >
                        {cell.d}
                      </Day>
                    </Cell>
                  );
                })}
              </Grid>

              {withTime ? (
                <TimeRow>
                  <span>시간</span>
                  <TimeSelect
                    aria-label="시"
                    value={time?.h ?? 0}
                    disabled={!selected}
                    onChange={(e) => selected && emit(selected, Number(e.target.value))}
                  >
                    {HOURS.map((h) => (
                      <option key={h} value={h}>
                        {pad(h)}시
                      </option>
                    ))}
                  </TimeSelect>
                  <TimeSelect
                    aria-label="분"
                    value={time?.min ?? 0}
                    disabled={!selected}
                    onChange={(e) => selected && emit(selected, undefined, Number(e.target.value))}
                  >
                    {minuteOptions.map((m) => (
                      <option key={m} value={m}>
                        {pad(m)}분
                      </option>
                    ))}
                  </TimeSelect>
                </TimeRow>
              ) : null}

              <Footer>
                <FooterButton
                  type="button"
                  disabled={isDisabledDay(today)}
                  onClick={() => {
                    setView({ y: today.y, m: today.m });
                    pick(today);
                  }}
                >
                  오늘
                </FooterButton>
                {withTime ? (
                  <FooterButton type="button" $primary onClick={() => close()}>
                    완료
                  </FooterButton>
                ) : null}
              </Footer>
            </Popover>,
            document.body,
          )
        : null}
    </InputFrame>
  );
}
