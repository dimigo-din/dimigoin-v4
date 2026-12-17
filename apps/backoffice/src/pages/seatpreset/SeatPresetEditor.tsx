import { useEffect, useMemo, useRef, useState } from "react";
import styled, { css, type DefaultTheme, useTheme } from "styled-components";
import {
  createStayPreset,
  getStayPreset,
  type SeatLayout,
  type StayPresetDetail,
  type StaySeatTarget,
  updateStayPreset,
} from "../../api/stay.ts";
import Loading from "../../components/Loading.tsx";
import UnsavedChangesBar from "../../components/UnsavedChangesBar.tsx";
import { UIControl, UITextButton } from "../../components/ui";
import { useToast } from "../../providers/ToastProvider.tsx";
import { mobile } from "../../styles/media.ts";
import { interaction, typo } from "../../styles/mixins.ts";
import { rem } from "../../styles/units.ts";
import { getErrorMessage } from "../../utils/error.ts";
import {
  allSeats,
  compressSeats,
  expandRanges,
  isBackendAcceptedRange,
  SEAT_TARGETS,
  targetLabel,
} from "../../utils/seatPreset.ts";
import {
  Card,
  CardHint,
  CardRow,
  CardTitle,
  FormArea,
  NameInput,
  RowBadge,
  TitleBar,
  TitleText,
} from "../stay/stayLayout.ts";

// ─── 구역 색 ──────────────────────────────────────────────────────────────────

type Zones = Record<StaySeatTarget, Set<string>>;

const zoneColor = (theme: DefaultTheme, target: StaySeatTarget) => {
  const s = theme.Colors.Solid;
  return {
    "1_male": { fg: s.Blue, bg: s.Translucent.Blue },
    "1_female": { fg: s.Pink, bg: s.Translucent.Pink },
    "2_male": { fg: s.Green, bg: s.Translucent.Green },
    "2_female": { fg: s.Orange, bg: s.Translucent.Orange },
    "3_male": { fg: s.Indigo, bg: s.Translucent.Indigo },
    "3_female": { fg: s.Purple, bg: s.Translucent.Purple },
  }[target];
};

const emptyZones = (): Zones =>
  Object.fromEntries(SEAT_TARGETS.map((t) => [t, new Set<string>()])) as Zones;

const zonesOf = (preset: StayPresetDetail, valid: Set<string>): Zones => {
  const zones = emptyZones();
  for (const target of SEAT_TARGETS) {
    const ranges = preset.stay_seat_preset_range
      .filter((r) => r.target === target)
      .map((r) => r.range);
    zones[target] = expandRanges(ranges, valid);
  }
  return zones;
};

/** 변경 여부 비교용 직렬화 */
const serialize = (name: string, onlyReadingRoom: boolean, zones: Zones) =>
  JSON.stringify({
    name,
    onlyReadingRoom,
    zones: SEAT_TARGETS.map((t) => [...zones[t]].sort()),
  });

// ─── 스타일 ───────────────────────────────────────────────────────────────────

const ZoneGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: ${({ theme }) => theme.Component.Spacing[150]};

  @media (max-width: 1300px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  ${mobile} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const ZoneButton = styled.button<{ $fg: string; $bg: string; $active: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.125rem;
  padding: ${({ theme }) => `${theme.Component.Spacing[200]} ${theme.Component.Spacing[300]}`};
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  cursor: pointer;
  text-align: left;
  background-color: ${({ $bg, $active, theme }) =>
    $active ? $bg : theme.Colors.Components.Fill.Standard.Secondary};
  box-shadow: inset 0 0 0 ${({ $active }) => ($active ? "0.125rem" : "1px")}
    ${({ $fg, $active, theme }) => ($active ? $fg : theme.Colors.Line.Outline)};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${interaction()}

  > strong {
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.Component.Spacing[150]};
    ${typo("Body", "strong")}
  }

  > strong::before {
    content: "";
    width: 0.625rem;
    height: 0.625rem;
    border-radius: ${({ theme }) => theme.Component.Radius.circle};
    background-color: ${({ $fg }) => $fg};
  }

  > span {
    color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
    ${typo("Footnote", "regular")}
  }
`;

const ZoneInfo = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  flex-wrap: wrap;
  color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
  ${typo("Footnote", "regular")}

  > code {
    font-family: inherit;
    word-break: break-all;
  }
`;

const SeatMap = styled.div`
  overflow: auto;
  padding: ${({ theme }) => theme.Component.Spacing[200]};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  touch-action: none;
`;

const Section = styled.div<{ $offset?: number }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[100]};
  width: max-content;
  padding-left: ${({ $offset }) => ($offset ? rem($offset) : 0)};

  & + & {
    margin-top: ${({ theme }) => theme.Component.Spacing[400]};
    padding-top: ${({ theme }) => theme.Component.Spacing[400]};
    border-top: 1px solid ${({ theme }) => theme.Colors.Line.Divider};
  }
`;

const PairGap = styled.div`
  height: ${({ theme }) => theme.Component.Spacing[300]};
`;

const SeatRowEl = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const RowLabel = styled.button`
  width: 1.75rem;
  height: 2.25rem;
  flex-shrink: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[200]};
  background: transparent;
  cursor: pointer;
  color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  ${typo("Footnote", "strong")}
  ${interaction()}
`;

const CELL_W = 44;
const BLOCK_GAP = 16;

const SeatCell = styled.div<{
  $fg?: string;
  $bg?: string;
  $blockEnd: boolean;
  /** 사각형 드래그 미리보기: add = 추가될 좌석 · remove = 제거될 좌석 */
  $preview?: "add" | "remove";
  $previewColor: string;
}>`
  position: relative;
  width: ${rem(CELL_W)};
  height: 2.25rem;
  flex-shrink: 0;
  margin-right: ${({ $blockEnd }) => ($blockEnd ? rem(BLOCK_GAP) : 0)};
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.Component.Radius[200]};
  cursor: pointer;
  ${typo("Caption", "regular")}
  ${({ theme, $fg, $bg }) =>
    $fg && $bg
      ? css`
          background-color: ${$bg};
          box-shadow: inset 0 0 0 0.125rem ${$fg};
          color: ${$fg};
          font-weight: ${theme.Font.Caption.weight.strong};
        `
      : css`
          background-color: ${theme.Colors.Components.Fill.Standard.Primary};
          box-shadow: inset 0 0 0 1px ${theme.Colors.Line.Outline};
          color: ${theme.Colors.Content.Standard.Tertiary};
        `}

  &:hover {
    filter: brightness(0.96);
  }

  ${({ $preview, $previewColor, theme }) =>
    $preview === "add"
      ? css`
          outline: 0.125rem dashed ${$previewColor};
          outline-offset: -0.125rem;
          background-color: ${theme.Colors.Components.Interaction.Pressed};
        `
      : $preview === "remove"
        ? css`
            outline: 0.125rem dashed ${theme.Colors.Core.Status.Negative};
            outline-offset: -0.125rem;
            opacity: 0.45;
          `
        : ""}
`;

const Dots = styled.span`
  position: absolute;
  left: 0.1875rem;
  right: 0.1875rem;
  bottom: 0.1875rem;
  display: flex;
  justify-content: center;
  gap: 0.125rem;
  pointer-events: none;

  > i {
    width: 0.3125rem;
    height: 0.3125rem;
    border-radius: ${({ theme }) => theme.Component.Radius.circle};
  }
`;

// ─── 컴포넌트 ─────────────────────────────────────────────────────────────────

export interface SeatPresetEditorProps {
  /** 프리셋 id. "new" 면 새 프리셋 */
  id: string;
  layout: SeatLayout;
  onDirtyChange: (dirty: boolean) => void;
  onSaved: (id: string) => void;
  onCancelNew: () => void;
}

/** 열람실 좌석 프리셋 편집기: 구역을 고르고 좌석을 클릭/드래그로 칠합니다. */
export default function SeatPresetEditor({
  id,
  layout,
  onDirtyChange,
  onSaved,
  onCancelNew,
}: SeatPresetEditorProps) {
  const { showToast } = useToast();
  const theme = useTheme();
  const isNew = id === "new";
  const valid = useMemo(() => allSeats(layout), [layout]);

  const [preset, setPreset] = useState<StayPresetDetail | null>(null);
  const [name, setName] = useState("");
  const [onlyReadingRoom, setOnlyReadingRoom] = useState(true);
  const [zones, setZones] = useState<Zones>(emptyZones);
  const [activeZone, setActiveZone] = useState<StaySeatTarget>("1_male");
  const [snapshot, setSnapshot] = useState("");
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);

  /** 사각형 드래그 진행 상태 (미리보기용). mode: add = 추가 · remove = 제거 */
  const [rect, setRect] = useState<{
    anchor: string;
    current: string;
    mode: "add" | "remove";
  } | null>(null);
  /** 손을 뗄 때 사각형을 반영하는 함수 (최신 상태를 참조하도록 매 렌더 갱신) */
  const finishRect = useRef<() => void>(() => {});

  const applyState = (nextName: string, nextOnly: boolean, nextZones: Zones) => {
    setName(nextName);
    setOnlyReadingRoom(nextOnly);
    setZones(nextZones);
    setSnapshot(serialize(nextName, nextOnly, nextZones));
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: id 가 바뀔 때만 다시 불러옴 (id 별로 새로 마운트됨)
  useEffect(() => {
    if (isNew) {
      applyState("", true, emptyZones());
      return;
    }
    let alive = true;
    setIsLoading(true);
    getStayPreset(id)
      .then((data) => {
        if (!alive) return;
        setPreset(data);
        applyState(data.name, data.only_reading_room, zonesOf(data, valid));
      })
      .catch((e) => showToast(getErrorMessage(e, "좌석 배치를 불러오지 못했습니다."), "danger"))
      .finally(() => alive && setIsLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  const isDirty =
    isNew || (snapshot !== "" && serialize(name, onlyReadingRoom, zones) !== snapshot);
  // biome-ignore lint/correctness/useExhaustiveDependencies: 변경 여부가 바뀔 때만 부모에 알림
  useEffect(() => onDirtyChange(isDirty), [isDirty]);

  // 화면 어디에서 손을 떼도 드래그 종료
  useEffect(() => {
    const stop = () => {
      finishRect.current();
    };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const paint = (seats: string[], mode: "add" | "remove") =>
    setZones((z) => {
      const next = new Set(z[activeZone]);
      for (const seat of seats) {
        if (mode === "add") next.add(seat);
        else next.delete(seat);
      }
      return { ...z, [activeZone]: next };
    });

  const seatFromEvent = (e: React.PointerEvent) =>
    (e.target as HTMLElement).closest<HTMLElement>("[data-seat]")?.dataset.seat;

  /** 두 좌석을 꼭짓점으로 하는 사각형 안의 좌석들 (배치에 있는 좌석만) */
  const seatsInRect = (a: string, b: string) => {
    const c1 = Math.min(a.charCodeAt(0), b.charCodeAt(0));
    const c2 = Math.max(a.charCodeAt(0), b.charCodeAt(0));
    const n1 = Math.min(Number(a.slice(1)), Number(b.slice(1)));
    const n2 = Math.max(Number(a.slice(1)), Number(b.slice(1)));
    const seats: string[] = [];
    for (let c = c1; c <= c2; c++) {
      for (let n = n1; n <= n2; n++) {
        const seat = `${String.fromCharCode(c)}${n}`;
        if (valid.has(seat)) seats.push(seat);
      }
    }
    return seats;
  };

  finishRect.current = () => {
    if (!rect) return;
    paint(seatsInRect(rect.anchor, rect.current), rect.mode);
    setRect(null);
  };

  const rectPreview = rect ? new Set(seatsInRect(rect.anchor, rect.current)) : null;

  const onPointerDown = (e: React.PointerEvent) => {
    const seat = seatFromEvent(e);
    if (!seat) return;
    e.preventDefault();
    // 이미 칠한 좌석에서 시작하면 사각형 안을 지움
    const mode = zones[activeZone].has(seat) ? "remove" : "add";
    setRect({ anchor: seat, current: seat, mode });
  };

  const onPointerOver = (e: React.PointerEvent) => {
    const seat = seatFromEvent(e);
    if (seat && rect && seat !== rect.current) setRect({ ...rect, current: seat });
  };

  /** 열 전체 토글: 모두 포함돼 있으면 제거, 아니면 추가 */
  const toggleColumn = (col: { name: string; max_row: number }) => {
    const seats = Array.from({ length: col.max_row }, (_, i) => `${col.name}${i + 1}`);
    const allIn = seats.every((s) => zones[activeZone].has(s));
    paint(seats, allIn ? "remove" : "add");
  };

  const revert = () => {
    if (isNew) onCancelNew();
    else if (preset) applyState(preset.name, preset.only_reading_room, zonesOf(preset, valid));
  };

  const save = async () => {
    if (!name.trim()) {
      showToast("좌석 배치 이름을 입력해주세요.", "warning");
      return;
    }
    const mappings = SEAT_TARGETS.map((target) => ({
      target,
      ranges: compressSeats(zones[target], layout),
    })).filter((m) => m.ranges.length > 0);

    const rejected = mappings.flatMap((m) => m.ranges).filter((r) => !isBackendAcceptedRange(r));
    if (rejected.length > 0) {
      showToast(
        `서버에서 저장할 수 없는 좌석 범위가 있습니다. (${[...new Set(rejected)].join(", ")})`,
        "danger",
      );
      return;
    }

    setIsSaving(true);
    try {
      const payload = { name: name.trim(), only_readingRoom: onlyReadingRoom, mappings };
      const saved = isNew
        ? await createStayPreset(payload)
        : await updateStayPreset({ ...payload, id });
      showToast(isNew ? "좌석 배치를 추가했습니다." : "변경사항을 저장했습니다.", "info");
      setPreset(saved);
      applyState(saved.name, saved.only_reading_room, zonesOf(saved, valid));
      onSaved(saved.id);
    } catch (e) {
      showToast(getErrorMessage(e, "좌석 배치를 저장하지 못했습니다."), "danger");
    } finally {
      setIsSaving(false);
    }
  };

  const activeRanges = useMemo(
    () => compressSeats(zones[activeZone], layout),
    [zones, activeZone, layout],
  );

  const renderRow = (col: { name: string; max_row: number }) => (
    <SeatRowEl key={col.name}>
      <RowLabel
        type="button"
        title={`${col.name}열 전체를 ${targetLabel(activeZone)} 구역에 추가/제거`}
        onClick={() => toggleColumn(col)}
      >
        {col.name}
      </RowLabel>
      {Array.from({ length: col.max_row }, (_, i) => {
        const seat = `${col.name}${i + 1}`;
        const inActive = zones[activeZone].has(seat);
        const color = inActive ? zoneColor(theme, activeZone) : undefined;
        const others = SEAT_TARGETS.filter((t) => t !== activeZone && zones[t].has(seat));
        return (
          <SeatCell
            key={seat}
            data-seat={seat}
            $fg={color?.fg}
            $bg={color?.bg}
            $blockEnd={(i + 1) % 9 === 0 && i + 1 !== col.max_row}
            $preview={rectPreview?.has(seat) ? rect?.mode : undefined}
            $previewColor={zoneColor(theme, activeZone).fg}
            title={[seat, ...SEAT_TARGETS.filter((t) => zones[t].has(seat)).map(targetLabel)].join(
              " · ",
            )}
          >
            {seat}
            {others.length > 0 ? (
              <Dots aria-hidden="true">
                {others.map((t) => (
                  <i key={t} style={{ backgroundColor: zoneColor(theme, t).fg }} />
                ))}
              </Dots>
            ) : null}
          </SeatCell>
        );
      })}
    </SeatRowEl>
  );

  const renderSection = (columns: { name: string; max_row: number }[], offset?: number) => (
    <Section $offset={offset}>
      {columns.map((col, i) => (
        <div key={col.name}>
          {i > 0 && i % 2 === 0 ? <PairGap /> : null}
          {renderRow(col)}
        </div>
      ))}
    </Section>
  );

  // 오른쪽 구역은 왼쪽 구역의 두 번째 블록(10번째 칸)에 맞춰 정렬
  const rightOffset = 9 * (CELL_W + 4) + BLOCK_GAP;

  return (
    <>
      <TitleBar>
        <TitleText>{isNew ? "새로운 좌석 배치 추가하기" : name || "좌석 배치"}</TitleText>
        <RowBadge tone={onlyReadingRoom ? "Accent" : "Grayscale"}>
          {onlyReadingRoom ? "열람실 신청만 허용" : "열람실 외 신청 허용"}
        </RowBadge>
      </TitleBar>

      <FormArea aria-label="좌석 배치 편집">
        {isLoading ? (
          <Loading />
        ) : (
          <>
            <CardRow>
              <CardTitle as="label" htmlFor="preset-name">
                이름
              </CardTitle>
              <NameInput
                id="preset-name"
                placeholder="일반잔류, 3학년 우선 등..."
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </CardRow>

            <CardRow>
              <CardTitle as="label" htmlFor="preset-only">
                열람실 신청만 허용
              </CardTitle>
              <UIControl
                id="preset-only"
                kind="Toggle"
                checked={onlyReadingRoom}
                onChange={setOnlyReadingRoom}
                aria-label="열람실 신청만 허용"
              />
              <CardHint style={{ flexBasis: "100%" }}>
                켜면 학생은 잔류 신청 시 반드시 열람실 좌석을 골라야 합니다. 끄면 열람실이 아닌
                곳(교실 등)으로도 신청할 수 있습니다.
              </CardHint>
            </CardRow>

            <Card>
              <CardTitle>구역</CardTitle>
              <ZoneGrid role="radiogroup" aria-label="편집할 구역">
                {SEAT_TARGETS.map((target) => {
                  const c = zoneColor(theme, target);
                  return (
                    <ZoneButton
                      key={target}
                      type="button"
                      role="radio"
                      aria-checked={target === activeZone}
                      $fg={c.fg}
                      $bg={c.bg}
                      $active={target === activeZone}
                      onClick={() => setActiveZone(target)}
                    >
                      <strong>{targetLabel(target)}</strong>
                      <span>{zones[target].size}석</span>
                    </ZoneButton>
                  );
                })}
              </ZoneGrid>
              <ZoneInfo>
                <code>
                  {activeRanges.length > 0
                    ? `범위: ${activeRanges.join(", ")}`
                    : "아직 지정된 좌석이 없습니다."}
                </code>
                {zones[activeZone].size > 0 ? (
                  <UITextButton
                    size="Large"
                    tone="Negative"
                    onClick={() => setZones((z) => ({ ...z, [activeZone]: new Set() }))}
                  >
                    {targetLabel(activeZone)} 구역 비우기
                  </UITextButton>
                ) : null}
              </ZoneInfo>
            </Card>

            <Card>
              <CardTitle>열람실 좌석</CardTitle>
              <SeatMap onPointerDown={onPointerDown} onPointerOver={onPointerOver}>
                {renderSection(layout.left_columns)}
                {renderSection(layout.right_columns, rightOffset)}
              </SeatMap>
            </Card>

            <UnsavedChangesBar
              visible={isDirty}
              message={
                isNew
                  ? "새 좌석 배치를 아직 저장하지 않았습니다."
                  : "좌석 배치의 변경사항이 있습니다!"
              }
              revertLabel={isNew ? "취소" : "되돌리기"}
              saveLabel={isNew ? "좌석 배치 추가" : "변경사항 저장"}
              saving={isSaving}
              onRevert={revert}
              onSave={save}
            />
          </>
        )}
      </FormArea>
    </>
  );
}
