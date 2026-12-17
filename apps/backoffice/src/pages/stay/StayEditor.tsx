import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import {
  createStay,
  getStay,
  type Stay,
  type StayPresetListItem,
  updateStay,
} from "../../api/stay.ts";
import Loading from "../../components/Loading.tsx";
import UnsavedChangesBar from "../../components/UnsavedChangesBar.tsx";
import { type BadgeTone, UIDateInput } from "../../components/ui";
import { useToast } from "../../providers/ToastProvider.tsx";
import { mobile } from "../../styles/media.ts";
import { getErrorMessage } from "../../utils/error.ts";
import { formatDateRange, getStayStatus, type StayStatus } from "../../utils/stayStatus.ts";
import {
  Card,
  CardRow,
  CardTitle,
  FormArea,
  GradeLabel,
  GradeRow,
  NameInput,
  PresetSelect,
  RangeLabel,
  RangeRow,
  RowBadge,
  TitleBar,
  TitleText,
} from "./stayLayout.ts";

// ─── 날짜 변환 (KST) ──────────────────────────────────────────────────────────

const KST = "Asia/Seoul";
const GRADES = [1, 2, 3] as const;
type Grade = (typeof GRADES)[number];

/** ISO(UTC) → datetime-local 값 (KST) */
const toLocalDateTime = (iso?: string | null) =>
  iso ? format(new TZDate(iso, KST), "yyyy-MM-dd'T'HH:mm") : "";

/** datetime-local 값 (KST) → ISO(UTC) */
const fromLocalDateTime = (local: string) => new Date(new TZDate(local, KST)).toISOString();

export const stayStatusTone: Record<StayStatus["color"], BadgeTone> = {
  Green: "Positive",
  Yellow: "Warning",
  Red: "Negative",
};

// ─── 폼 ───────────────────────────────────────────────────────────────────────

type StayForm = {
  name: string;
  from: string;
  to: string;
  seatPreset: string;
  outingDay: string[];
  periods: Record<Grade, { start: string; end: string }>;
};

const emptyForm = (): StayForm => ({
  name: "",
  from: "",
  to: "",
  seatPreset: "",
  outingDay: [],
  periods: { 1: { start: "", end: "" }, 2: { start: "", end: "" }, 3: { start: "", end: "" } },
});

const formOf = (stay: Stay): StayForm => {
  const form = emptyForm();
  form.name = stay.name;
  form.from = stay.stay_from.slice(0, 10);
  form.to = stay.stay_to.slice(0, 10);
  form.seatPreset = stay.stay_seat_preset?.id ?? "";
  form.outingDay = stay.outing_day ?? [];
  for (const p of stay.stay_apply_period_stay ?? []) {
    form.periods[p.grade] = {
      start: toLocalDateTime(p.apply_start),
      end: toLocalDateTime(p.apply_end),
    };
  }
  return form;
};

const validate = (form: StayForm): string | null => {
  if (!form.name.trim()) return "잔류명을 입력해주세요.";
  if (!form.from || !form.to) return "잔류 기간을 입력해주세요.";
  if (form.from > form.to) return "잔류 기간의 시작일이 종료일보다 늦습니다.";
  for (const grade of GRADES) {
    const { start, end } = form.periods[grade];
    if (!start && !end) continue;
    if (!start || !end) return `${grade}학년 신청 기간의 시작과 끝을 모두 입력해주세요.`;
    if (start >= end) return `${grade}학년 신청 기간의 시작이 끝보다 늦습니다.`;
  }
  if (!GRADES.some((g) => form.periods[g].start)) return "신청 기간을 한 학년 이상 입력해주세요.";
  if (!form.seatPreset) return "열람실 좌석 배치를 선택해주세요.";
  return null;
};

const DateTimeInput = styled(UIDateInput)`
  width: 15.625rem;

  ${mobile} {
    flex: 1 1 12.5rem;
    width: auto;
    min-width: 0;
  }
`;

const DateInput = styled(UIDateInput)`
  width: 12.5rem;

  ${mobile} {
    flex: 1 1 10rem;
    width: auto;
    min-width: 0;
  }
`;

// ─── 컴포넌트 ─────────────────────────────────────────────────────────────────

export interface StayEditorProps {
  /** 잔류 일정 id. "new" 면 새 일정 작성 */
  id: string;
  presets: StayPresetListItem[];
  onDirtyChange: (dirty: boolean) => void;
  /** 저장 완료 후 저장된 일정 id */
  onSaved: (id: string) => void;
  /** 새 일정 작성 취소 */
  onCancelNew: () => void;
}

/** 잔류 일정(개별 회차) 편집기 */
export default function StayEditor({
  id,
  presets,
  onDirtyChange,
  onSaved,
  onCancelNew,
}: StayEditorProps) {
  const { showToast } = useToast();
  const isNew = id === "new";

  const [stay, setStay] = useState<Stay | null>(null);
  const [form, setForm] = useState<StayForm>(emptyForm);
  const [snapshot, setSnapshot] = useState("");
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);

  const applyForm = (next: StayForm) => {
    setForm(next);
    setSnapshot(JSON.stringify(next));
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: id 가 바뀔 때만 다시 불러옴 (편집기는 id 별로 key 를 달리해 새로 마운트됨)
  useEffect(() => {
    if (isNew) {
      applyForm({ ...emptyForm(), seatPreset: presets[0]?.id ?? "" });
      return;
    }
    let alive = true;
    setIsLoading(true);
    getStay(id)
      .then((data) => {
        if (!alive) return;
        setStay(data);
        applyForm(formOf(data));
      })
      .catch((e) => showToast(getErrorMessage(e, "잔류 일정을 불러오지 못했습니다."), "danger"))
      .finally(() => alive && setIsLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  const isDirty = isNew || (snapshot !== "" && JSON.stringify(form) !== snapshot);
  // biome-ignore lint/correctness/useExhaustiveDependencies: 변경 여부가 바뀔 때만 부모에 알림
  useEffect(() => onDirtyChange(isDirty), [isDirty]);

  const revert = () => {
    if (isNew) onCancelNew();
    else if (stay) applyForm(formOf(stay));
  };

  const save = async () => {
    const error = validate(form);
    if (error) {
      showToast(error, "warning");
      return;
    }
    const payload = {
      name: form.name.trim(),
      from: form.from,
      to: form.to,
      outing_day: form.outingDay,
      seat_preset: form.seatPreset,
      period: GRADES.filter((g) => form.periods[g].start && form.periods[g].end).map((g) => ({
        grade: g,
        start: fromLocalDateTime(form.periods[g].start),
        end: fromLocalDateTime(form.periods[g].end),
      })),
    };

    setIsSaving(true);
    try {
      const saved = isNew ? await createStay(payload) : await updateStay({ ...payload, id });
      showToast(isNew ? "잔류 일정을 추가했습니다." : "변경사항을 저장했습니다.", "info");
      setStay(saved);
      applyForm(formOf(saved));
      onSaved(saved.id);
    } catch (e) {
      showToast(getErrorMessage(e, "잔류 일정을 저장하지 못했습니다."), "danger");
    } finally {
      setIsSaving(false);
    }
  };

  const setPeriod = (grade: Grade, key: "start" | "end", value: string) =>
    setForm((f) => ({
      ...f,
      periods: { ...f.periods, [grade]: { ...f.periods[grade], [key]: value } },
    }));

  const status = useMemo(() => (stay ? getStayStatus(stay) : null), [stay]);

  const presetOptions = useMemo(() => {
    const options = presets.map((p) => ({ label: p.name, value: p.id }));
    const linked = stay?.stay_seat_preset;
    if (linked && !presets.some((p) => p.id === linked.id)) {
      options.unshift({ label: linked.name, value: linked.id });
    }
    return options;
  }, [presets, stay]);

  return (
    <>
      <TitleBar>
        <TitleText>
          {isNew
            ? "새로운 잔류 일정 추가하기"
            : stay
              ? `${stay.name} (${formatDateRange(stay.stay_from, stay.stay_to)})`
              : "잔류 일정을 불러오는 중..."}
        </TitleText>
        {status && !isNew ? (
          <RowBadge tone={stayStatusTone[status.color]}>{status.label}</RowBadge>
        ) : null}
      </TitleBar>

      <FormArea aria-label="잔류 일정 편집">
        {isLoading ? (
          <Loading />
        ) : (
          <>
            <CardRow>
              <CardTitle as="label" htmlFor="stay-name">
                잔류명
              </CardTitle>
              <NameInput
                id="stay-name"
                placeholder="잔류 이름을 입력하세요."
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </CardRow>

            <Card>
              <CardTitle>신청 기간</CardTitle>
              {GRADES.map((grade) => (
                <GradeRow key={grade}>
                  <GradeLabel>{grade}학년</GradeLabel>
                  <DateTimeInput
                    type="datetime-local"
                    aria-label={`${grade}학년 신청 시작`}
                    value={form.periods[grade].start}
                    rangeEnd={form.periods[grade].end}
                    onChange={(v) => setPeriod(grade, "start", v)}
                  />
                  <RangeLabel>부터</RangeLabel>
                  <DateTimeInput
                    type="datetime-local"
                    aria-label={`${grade}학년 신청 종료`}
                    value={form.periods[grade].end}
                    min={form.periods[grade].start || undefined}
                    rangeStart={form.periods[grade].start}
                    onChange={(v) => setPeriod(grade, "end", v)}
                  />
                  <RangeLabel>까지</RangeLabel>
                </GradeRow>
              ))}
            </Card>

            <CardRow>
              <CardTitle>잔류 기간</CardTitle>
              <RangeRow>
                <DateInput
                  type="date"
                  aria-label="잔류 시작일"
                  value={form.from}
                  rangeEnd={form.to}
                  onChange={(v) => setForm((f) => ({ ...f, from: v }))}
                />
                <RangeLabel>부터</RangeLabel>
                <DateInput
                  type="date"
                  aria-label="잔류 종료일"
                  value={form.to}
                  min={form.from || undefined}
                  rangeStart={form.from}
                  onChange={(v) => setForm((f) => ({ ...f, to: v }))}
                />
                <RangeLabel>까지</RangeLabel>
              </RangeRow>
            </CardRow>

            <CardRow>
              <CardTitle as="label" htmlFor="stay-seat-preset">
                열람실 좌석
              </CardTitle>
              <PresetSelect
                id="stay-seat-preset"
                leadingIcon="chart"
                value={form.seatPreset}
                placeholder="좌석 배치 선택"
                options={presetOptions}
                onChange={(e) => setForm((f) => ({ ...f, seatPreset: e.target.value }))}
              />
            </CardRow>

            <UnsavedChangesBar
              visible={isDirty}
              message={
                isNew
                  ? "새 잔류 일정을 아직 저장하지 않았습니다."
                  : "잔류 일정의 변경사항이 있습니다!"
              }
              revertLabel={isNew ? "취소" : "되돌리기"}
              saveLabel={isNew ? "잔류 일정 추가" : "변경사항 저장"}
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
