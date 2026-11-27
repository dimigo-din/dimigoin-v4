import { format } from "date-fns";
import type { SeatLayout, Stay, StayApply } from "../api/stay.ts";
import { color, fontFamily } from "../styles/tokens/index.ts";

/**
 * 열람실 좌석 배치도를 PNG로 그립니다.
 *
 * 화면을 캡처(html2canvas)하지 않고 Canvas 2D로 직접 그리므로
 * - 화면 테마(다크 모드)와 무관하게 항상 밝은 인쇄용 색상
 * - 화면 크기와 무관하게 같은 크기 · 해상도
 * - 제목 · 기간 · 학년 범례 · 인원 포함
 * 의 이미지를 만듭니다. 색상은 Factory 94 Light 토큰을 사용합니다.
 */

const c = color.Light;

const CELL_W = 76;
const CELL_H = 64;
const GAP = 8;
const BLOCK_GAP = 20; // 9칸마다 통로
const GROUP_GAP = 20; // 열 묶음(2열) 사이
const PAD = 48;
const HEADER_H = 96;
const FOOTER_H = 40;
const SCALE = 3;

const GRADE_COLOR: Record<number, { fg: string; bg: string }> = {
  1: { fg: c.Solid.Blue, bg: c.Solid.Translucent.Blue },
  2: { fg: c.Solid.Purple, bg: c.Solid.Translucent.Purple },
  3: { fg: c.Solid.Pink, bg: c.Solid.Translucent.Pink },
};

type Column = { name: string; max_row: number };

const rowWidth = (count: number) =>
  count * CELL_W + (count - 1) * GAP + Math.floor((count - 1) / 9) * BLOCK_GAP;

const font = (size: number, weight: number) => `${weight} ${size}px ${fontFamily}`;

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** 열 목록을 2열씩 묶어 행 단위로 그리고, 다음 y 위치를 반환 */
function drawSection(
  ctx: CanvasRenderingContext2D,
  columns: Column[],
  x0: number,
  y0: number,
  takenBySeat: Map<string, StayApply>,
) {
  let y = y0;
  for (let i = 0; i < columns.length; i += 2) {
    for (const col of columns.slice(i, i + 2)) {
      for (let r = 0; r < col.max_row; r++) {
        const seat = `${col.name}${r + 1}`;
        const x = x0 + r * (CELL_W + GAP) + Math.floor(r / 9) * BLOCK_GAP;
        const taken = takenBySeat.get(seat);
        const tone = taken ? GRADE_COLOR[taken.user.grade] : undefined;

        roundRect(ctx, x, y, CELL_W, CELL_H, 8);
        if (tone) {
          ctx.fillStyle = c.Solid.White;
          ctx.fill();
          ctx.fillStyle = tone.bg;
          ctx.fill();
        } else {
          ctx.fillStyle = c.Background.Standard.Secondary;
          ctx.fill();
          ctx.strokeStyle = c.Line.Outline;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const cx = x + CELL_W / 2;
        if (taken && tone) {
          ctx.fillStyle = tone.fg;
          ctx.font = font(11, 600);
          ctx.fillText(seat, cx, y + 14);
          ctx.font = font(12, 500);
          ctx.fillText(
            `${taken.user.grade}${taken.user.class}${String(taken.user.number).padStart(2, "0")}`,
            cx,
            y + 32,
          );
          ctx.fillStyle = c.Content.Standard.Primary;
          ctx.font = font(13, 700);
          ctx.fillText(taken.user.name.replace(/[0-9]/g, ""), cx, y + 50, CELL_W - 8);
        } else {
          ctx.fillStyle = c.Content.Standard.Quaternary;
          ctx.font = font(13, 500);
          ctx.fillText(seat, cx, y + CELL_H / 2);
        }
      }
      y += CELL_H + GAP;
    }
    y += GROUP_GAP;
  }
  return y;
}

export async function seatLayoutToPng(
  layout: SeatLayout,
  stay: Stay,
  applies: StayApply[],
): Promise<string> {
  // 웹폰트(SUIT)가 로드된 뒤에 그려야 글꼴이 맞습니다.
  await document.fonts?.ready;

  const takenBySeat = new Map(applies.map((a) => [a.stay_seat, a]));
  const layoutSeats = new Set(
    [...layout.left_columns, ...layout.right_columns].flatMap((col) =>
      Array.from({ length: col.max_row }, (_, i) => `${col.name}${i + 1}`),
    ),
  );
  // 배치도에 있는 좌석에 앉은 인원만 셉니다. (도서관 등 좌석 미선택 잔류자 제외)
  const seatedCount = applies.filter((a) => layoutSeats.has(a.stay_seat)).length;

  const leftMax = Math.max(0, ...layout.left_columns.map((col) => col.max_row));
  const rightMax = Math.max(0, ...layout.right_columns.map((col) => col.max_row));
  // 화면과 같이 오른쪽 구역은 왼쪽 구역의 두 번째 블록(10번째 칸)에 맞춰 정렬
  const rightOffset = 9 * (CELL_W + GAP) + BLOCK_GAP;
  const contentW = Math.max(rowWidth(leftMax), rightOffset + rowWidth(rightMax));

  const sectionH = (cols: Column[]) =>
    Math.ceil(cols.length / 2) * GROUP_GAP + cols.length * (CELL_H + GAP);
  const contentH = sectionH(layout.left_columns) + 24 + sectionH(layout.right_columns);

  const width = PAD * 2 + contentW;
  const height = PAD + HEADER_H + contentH + FOOTER_H + PAD;

  const canvas = document.createElement("canvas");
  canvas.width = width * SCALE;
  canvas.height = height * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas를 사용할 수 없습니다.");
  ctx.scale(SCALE, SCALE);

  // 배경
  ctx.fillStyle = c.Background.Standard.Primary;
  ctx.fillRect(0, 0, width, height);

  // 헤더: 제목 · 기간
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = c.Content.Standard.Primary;
  ctx.font = font(28, 700);
  ctx.fillText(`${stay.name} 열람실 좌석 배치도`, PAD, PAD + 30);
  ctx.fillStyle = c.Content.Standard.Secondary;
  ctx.font = font(16, 400);
  ctx.fillText(
    `${format(new Date(stay.stay_from), "yyyy.MM.dd")} ~ ${format(new Date(stay.stay_to), "yyyy.MM.dd")}  ·  열람실 ${seatedCount}명`,
    PAD,
    PAD + 60,
  );

  // 범례 (오른쪽 정렬)
  ctx.font = font(14, 500);
  ctx.textBaseline = "middle";
  let lx = PAD + contentW;
  for (const grade of [3, 2, 1]) {
    const label = `${grade}학년`;
    const tw = ctx.measureText(label).width;
    lx -= tw;
    ctx.fillStyle = c.Content.Standard.Secondary;
    ctx.fillText(label, lx, PAD + 54);
    lx -= 20;
    roundRect(ctx, lx, PAD + 47, 14, 14, 4);
    ctx.fillStyle = GRADE_COLOR[grade].fg;
    ctx.fill();
    lx -= 20;
  }

  // 좌석
  const top = PAD + HEADER_H;
  let y = drawSection(ctx, layout.left_columns, PAD, top, takenBySeat);
  ctx.fillStyle = c.Line.Divider;
  ctx.fillRect(PAD, y - GROUP_GAP + 4, contentW, 1);
  y += 24 - GROUP_GAP + 8;
  drawSection(ctx, layout.right_columns, PAD + rightOffset, y, takenBySeat);

  // 푸터
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = c.Content.Standard.Tertiary;
  ctx.font = font(12, 400);
  ctx.fillText(
    `디미고인 · ${format(new Date(), "yyyy.MM.dd HH:mm")} 내보냄`,
    PAD + contentW,
    height - PAD + 8,
  );

  return canvas.toDataURL("image/png");
}
