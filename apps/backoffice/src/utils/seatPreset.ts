import type { SeatLayout, StaySeatTarget } from "../api/stay.ts";

/**
 * 좌석 프리셋 범위 ↔ 좌석 집합 변환.
 *
 * 좌석 id 는 "열 문자 + 번호" (예: "C12").
 * 범위는 두 좌석을 꼭짓점으로 하는 직사각형 (예: "A10:I18" = A~I 열의 10~18번).
 */

export const SEAT_TARGETS: StaySeatTarget[] = [
  "1_male",
  "1_female",
  "2_male",
  "2_female",
  "3_male",
  "3_female",
];

export const targetLabel = (target: StaySeatTarget) => {
  const [grade, gender] = target.split("_");
  return `${grade}학년 ${gender === "male" ? "남" : "여"}`;
};

type Column = { name: string; max_row: number };

const columnsOf = (layout: SeatLayout): Column[] => [
  ...layout.left_columns,
  ...layout.right_columns,
];

/** 배치에 존재하는 모든 좌석 */
export const allSeats = (layout: SeatLayout) =>
  new Set(
    columnsOf(layout).flatMap((col) =>
      Array.from({ length: col.max_row }, (_, i) => `${col.name}${i + 1}`),
    ),
  );

const parseSeat = (seat: string) => ({ col: seat.charAt(0), num: Number(seat.slice(1)) });

/** 범위 문자열 목록 → 좌석 집합 (배치에 없는 좌석은 제외) */
export const expandRanges = (ranges: string[], valid: Set<string>) => {
  const seats = new Set<string>();
  for (const range of ranges) {
    const [a, b] = range.split(":");
    if (!a || !b) continue;
    const p = parseSeat(a);
    const q = parseSeat(b);
    const c1 = Math.min(p.col.charCodeAt(0), q.col.charCodeAt(0));
    const c2 = Math.max(p.col.charCodeAt(0), q.col.charCodeAt(0));
    const n1 = Math.min(p.num, q.num);
    const n2 = Math.max(p.num, q.num);
    for (let c = c1; c <= c2; c++) {
      for (let n = n1; n <= n2; n++) {
        const seat = `${String.fromCharCode(c)}${n}`;
        if (valid.has(seat)) seats.add(seat);
      }
    }
  }
  return seats;
};

/**
 * 좌석 집합 → 직사각형 범위 목록.
 * 열마다 연속된 번호 구간을 구한 뒤, 바로 이웃한 열에서 같은 구간이 이어지면 하나로 합칩니다.
 */
export const compressSeats = (seats: Set<string>, layout: SeatLayout): string[] => {
  const result: string[] = [];
  /** 이전 열까지 이어지고 있는 직사각형: "시작-끝" → 시작 열 */
  let open = new Map<string, { startCol: string; endCol: string }>();
  let prevCode = -2;

  const flush = (map: Map<string, { startCol: string; endCol: string }>) => {
    for (const [key, rect] of map) {
      const [s, e] = key.split("-");
      result.push(`${rect.startCol}${s}:${rect.endCol}${e}`);
    }
  };

  for (const col of columnsOf(layout)) {
    const runs: [number, number][] = [];
    for (let n = 1; n <= col.max_row; n++) {
      if (!seats.has(`${col.name}${n}`)) continue;
      const last = runs[runs.length - 1];
      if (last && last[1] === n - 1) last[1] = n;
      else runs.push([n, n]);
    }

    const code = col.name.charCodeAt(0);
    const adjacent = code === prevCode + 1;
    const next = new Map<string, { startCol: string; endCol: string }>();
    for (const [s, e] of runs) {
      const key = `${s}-${e}`;
      const prev = adjacent ? open.get(key) : undefined;
      if (prev) {
        next.set(key, { startCol: prev.startCol, endCol: col.name });
        open.delete(key);
      } else {
        next.set(key, { startCol: col.name, endCol: col.name });
      }
    }
    flush(open);
    open = next;
    prevCode = code;
  }
  flush(open);
  return result;
};

const BACKEND_SEAT = "([A-L][1-9]|[A-L]1[0-8]|[M-N][1-7]|[O-T][1-9]|U[1-5])";
const BACKEND_RANGE = new RegExp(`^${BACKEND_SEAT}:${BACKEND_SEAT}$`);

export const isBackendAcceptedRange = (range: string) => BACKEND_RANGE.test(range);
