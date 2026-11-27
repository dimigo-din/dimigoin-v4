import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import {
  createStaySchedule,
  getStaySchedule,
  type StayPresetListItem,
  type StaySchedule,
  type StayScheduleDetail,
  updateStaySchedule,
} from "../../api/stay.ts";
import Loading from "../../components/Loading.tsx";
import UnsavedChangesBar from "../../components/UnsavedChangesBar.tsx";
import { UIBadge, UIChip, UISelect } from "../../components/ui";
import { useToast } from "../../providers/ToastProvider.tsx";
import { getErrorMessage } from "../../utils/error.ts";
import {
  Card,
  CardHint,
  CardRow,
  CardTitle,
  FormArea,
  GradeLabel,
  GradeRow,
  NameInput,
  PresetSelect,
  RangeLabel,
  RangeRow,
  TitleBar,
  TitleText,
} from "./stayLayout.ts";

// ─── 요일 ─────────────────────────────────────────────────────────────────────

/** 요일 번호는 백엔드와 같이 일요일 0 ~ 토요일 6 */
const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"] as const;
/** 화면에 보여주는 순서: 월 ~ 일 */
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
const orderOf = (day: number) => WEEK_ORDER.indexOf(day as (typeof WEEK_ORDER)[number]);

/** 시작 ~ 종료 요일 사이의 요일들 (월 ~ 일 순서) */
export const daysBetween = (from: number, to: number) =>
  WEEK_ORDER.slice(orderOf(from), orderOf(to) + 1);

export const dayName = (day: number) => DAY_NAMES[day] ?? "?";

/** 목록에 보여줄 요약. 예) "토~일 · 외출 일" */
export const scheduleSummary = (
  s: Pick<StayScheduleDetail, "stay_from" | "stay_to" | "outing_day">,
) => {
  const range =
    s.stay_from === s.stay_to
      ? dayName(s.stay_from)
      : `${dayName(s.stay_from)}~${dayName(s.stay_to)}`;
  const outing = [...s.outing_day]
    .sort((a, b) => orderOf(a) - orderOf(b))
    .map(dayName)
    .join("·");
  return outing ? `${range} · 외출 ${outing}` : range;
};

const DAY_OPTIONS = WEEK_ORDER.map((d) => ({ label: `${DAY_NAMES[d]}요일`, value: String(d) }));
const HOUR_OPTIONS = Array.from({ length: 24 }, (_, h) => ({
  label: `${String(h).padStart(2, "0")}:00`,
  value: String(h),
}));

// ─── 폼 ───────────────────────────────────────────────────────────────────────

const GRADES = [1, 2, 3] as const;
type Grade = (typeof GRADES)[number];
type PeriodForm = { startDay: string; startHour: string; endDay: string; endHour: string };

type ScheduleForm = {
  name: string;
  stayFrom: string;
  stayTo: string;
  outingDay: number[];
  seatPreset: string;
  periods: Record<Grade, PeriodForm>;
};

const emptyPeriod = (): PeriodForm => ({ startDay: "", startHour: "", endDay: "", endHour: "" });

const emptyForm = (): ScheduleForm => ({
  name: "",
  stayFrom: "",
  stayTo: "",
  outingDay: [],
  seatPreset: "",
  periods: { 1: emptyPeriod(), 2: emptyPeriod(), 3: emptyPeriod() },
});

const formOf = (s: StayScheduleDetail): ScheduleForm => {
  const form = emptyForm();
  form.name = s.name;
  form.stayFrom = String(s.stay_from);
  form.stayTo = String(s.stay_to);
  form.outingDay = [...s.outing_day];
  form.seatPreset = s.stay_seat_preset?.id ?? s.stay_seat_preset_id ?? "";
  for (const p of s.stay_apply_period_stay_schedule ?? []) {
    form.periods[p.grade] = {
      startDay: String(p.apply_start_day),
      startHour: String(p.apply_start_hour),
      endDay: String(p.apply_end_day),
      endHour: String(p.apply_end_hour),
    };
  }
  return form;
};

const isPeriodEmpty = (p: PeriodForm) => !p.startDay && !p.startHour && !p.endDay && !p.endHour;
const isPeriodFull = (p: PeriodForm) => !!(p.startDay && p.startHour && p.endDay && p.endHour);

/** 신청 기간 비교용 (자동생성은 일요일 시작 주 기준으로 계산됨) */
const weekKey = (day: string, hour: string) => Number(day) * 24 + Number(hour);

const validate = (form: ScheduleForm): string | null => {
  if (!form.name.trim()) return "이름을 입력해주세요.";
  if (form.stayFrom === "" || form.stayTo === "")
    return "잔류 시작 요일과 종료 요일을 선택해주세요.";
  if (orderOf(Number(form.stayFrom)) > orderOf(Number(form.stayTo)))
    return "잔류 종료 요일이 시작 요일보다 빠릅니다.";
  for (const grade of GRADES) {
    const p = form.periods[grade];
    if (isPeriodEmpty(p)) continue;
    if (!isPeriodFull(p)) return `${grade}학년 신청 기간의 요일과 시각을 모두 선택해주세요.`;
    if (weekKey(p.startDay, p.startHour) >= weekKey(p.endDay, p.endHour))
      return `${grade}학년 신청 기간의 시작이 끝보다 늦습니다. (일요일이 한 주의 시작입니다)`;
  }
  if (!GRADES.some((g) => isPeriodFull(form.periods[g])))
    return "신청 기간을 한 학년 이상 입력해주세요.";
  if (!form.seatPreset) return "열람실 좌석 배치를 선택해주세요.";
  return null;
};

const toPayload = (form: ScheduleForm): StaySchedule => ({
  name: form.name.trim(),
  stay_from: Number(form.stayFrom),
  stay_to: Number(form.stayTo),
  outing_day: form.outingDay,
  staySeatPreset: form.seatPreset,
  stayApplyPeriod: GRADES.filter((g) => isPeriodFull(form.periods[g])).map((g) => ({
    grade: g,
    apply_start_day: Number(form.periods[g].startDay),
    apply_start_hour: Number(form.periods[g].startHour),
    apply_end_day: Number(form.periods[g].endDay),
    apply_end_hour: Number(form.periods[g].endHour),
  })),
});

/** 요일 + 시각 + "부터/까지" 를 한 묶음으로 (줄바꿈 시 함께 이동) */
const DayTime = styled.span`
  display: inline-flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
`;

const DaySelect = styled(UISelect)`
  width: 130px;
`;

const HourSelect = styled(UISelect)`
  width: 120px;
`;

const ChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.Component.Spacing[150]};
`;

// ─── 컴포넌트 ─────────────────────────────────────────────────────────────────

export interface StayScheduleEditorProps {
  /** 스케줄 id. "new" 면 새 스케줄 작성 */
  id: string;
  presets: StayPresetListItem[];
  onDirtyChange: (dirty: boolean) => void;
  onSaved: (id: string) => void;
  onCancelNew: () => void;
}

/** 잔류 자동생성 스케줄 편집기 */
export default function StayScheduleEditor({
  id,
  presets,
  onDirtyChange,
  onSaved,
  onCancelNew,
}: StayScheduleEditorProps) {
  const { showToast } = useToast();
  const isNew = id === "new";

  const [schedule, setSchedule] = useState<StayScheduleDetail | null>(null);
  const [form, setForm] = useState<ScheduleForm>(emptyForm);
  const [snapshot, setSnapshot] = useState("");
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);

  const applyForm = (next: ScheduleForm) => {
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
    getStaySchedule(id)
      .then((data) => {
        if (!alive) return;
        setSchedule(data);
        applyForm(formOf(data));
      })
      .catch((e) => showToast(getErrorMessage(e, "자동생성 일정을 불러오지 못했습니다."), "danger"))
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
    else if (schedule) applyForm(formOf(schedule));
  };

  const save = async () => {
    const error = validate(form);
    if (error) {
      showToast(error, "warning");
      return;
    }
    setIsSaving(true);
    try {
      const payload = toPayload(form);
      const saved = isNew
        ? await createStaySchedule(payload)
        : await updateStaySchedule({ ...payload, id });
      showToast(isNew ? "자동생성 일정을 추가했습니다." : "변경사항을 저장했습니다.", "info");
      setSchedule(saved);
      applyForm(formOf(saved));
      onSaved(saved.id);
    } catch (e) {
      showToast(getErrorMessage(e, "자동생성 일정을 저장하지 못했습니다."), "danger");
    } finally {
      setIsSaving(false);
    }
  };

  /** 잔류 요일이 바뀌면 범위 밖의 외출 허용일은 제외 */
  const setStayRange = (key: "stayFrom" | "stayTo", value: string) =>
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (next.stayFrom !== "" && next.stayTo !== "") {
        if (orderOf(Number(next.stayFrom)) > orderOf(Number(next.stayTo))) {
          // 시작을 종료보다 뒤로 옮기면 종료를 시작에 맞춤
          if (key === "stayFrom") next.stayTo = value;
          else next.stayFrom = value;
        }
        const allowed = daysBetween(
          Number(next.stayFrom),
          Number(next.stayTo),
        ) as readonly number[];
        next.outingDay = f.outingDay.filter((d) => allowed.includes(d));
      }
      return next;
    });

  const toggleOutingDay = (day: number) =>
    setForm((f) => ({
      ...f,
      outingDay: f.outingDay.includes(day)
        ? f.outingDay.filter((d) => d !== day)
        : [...f.outingDay, day],
    }));

  const setPeriod = (grade: Grade, key: keyof PeriodForm, value: string) =>
    setForm((f) => ({
      ...f,
      periods: { ...f.periods, [grade]: { ...f.periods[grade], [key]: value } },
    }));

  const stayDays = useMemo(
    () =>
      form.stayFrom !== "" && form.stayTo !== ""
        ? daysBetween(Number(form.stayFrom), Number(form.stayTo))
        : [],
    [form.stayFrom, form.stayTo],
  );

  const presetOptions = useMemo(() => {
    const options = presets.map((p) => ({ label: p.name, value: p.id }));
    const linked = schedule?.stay_seat_preset;
    if (linked && !presets.some((p) => p.id === linked.id)) {
      options.unshift({ label: linked.name, value: linked.id });
    }
    return options;
  }, [presets, schedule]);

  return (
    <>
      <TitleBar>
        <TitleText>
          {isNew
            ? "새로운 자동생성 일정 추가하기"
            : schedule
              ? `${schedule.name} (매주 ${scheduleSummary(schedule)})`
              : "자동생성 일정을 불러오는 중..."}
        </TitleText>
        <UIBadge tone="Solid" leadingIcon="replay">
          매주 자동생성
        </UIBadge>
      </TitleBar>

      <FormArea aria-label="잔류 자동생성 편집">
        {isLoading ? (
          <Loading />
        ) : (
          <>
            <CardRow>
              <CardTitle as="label" htmlFor="schedule-name">
                이름
              </CardTitle>
              <NameInput
                id="schedule-name"
                placeholder="주말잔류 등 (생성되는 잔류 일정의 이름)"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </CardRow>

            <Card>
              <CardTitle>잔류일</CardTitle>
              <RangeRow>
                <RangeLabel>매주</RangeLabel>
                <DaySelect
                  aria-label="잔류 시작 요일"
                  placeholder="시작 요일"
                  value={form.stayFrom}
                  options={DAY_OPTIONS}
                  onChange={(e) => setStayRange("stayFrom", e.target.value)}
                />
                <RangeLabel>부터</RangeLabel>
                <DaySelect
                  aria-label="잔류 종료 요일"
                  placeholder="종료 요일"
                  value={form.stayTo}
                  options={DAY_OPTIONS.map((o) => ({
                    ...o,
                    disabled:
                      form.stayFrom !== "" &&
                      orderOf(Number(o.value)) < orderOf(Number(form.stayFrom)),
                  }))}
                  onChange={(e) => setStayRange("stayTo", e.target.value)}
                />
                <RangeLabel>까지</RangeLabel>
              </RangeRow>
            </Card>

            <Card>
              <CardTitle>자기계발외출 허용일</CardTitle>
              {stayDays.length === 0 ? (
                <CardHint>잔류일을 먼저 선택하면 그 안에서 고를 수 있습니다.</CardHint>
              ) : (
                <>
                  <ChipRow role="group" aria-label="자기계발외출 허용일">
                    {stayDays.map((day) => (
                      <UIChip
                        key={day}
                        tone="Accent"
                        selected={form.outingDay.includes(day)}
                        leadingIcon={form.outingDay.includes(day) ? "check" : undefined}
                        onClick={() => toggleOutingDay(day)}
                      >
                        {dayName(day)}요일
                      </UIChip>
                    ))}
                  </ChipRow>
                  <CardHint>선택하지 않으면 자기계발외출이 허용되지 않습니다.</CardHint>
                </>
              )}
            </Card>

            <Card>
              <CardTitle>신청 기간</CardTitle>
              <CardHint>
                신청 기간이 끝난 뒤의 잔류일로 생성됩니다. 요일은 일요일을 한 주의 시작으로
                계산합니다.
              </CardHint>
              {GRADES.map((grade) => (
                <GradeRow key={grade}>
                  <GradeLabel>{grade}학년</GradeLabel>
                  <DayTime>
                    <DaySelect
                      aria-label={`${grade}학년 신청 시작 요일`}
                      placeholder="요일"
                      value={form.periods[grade].startDay}
                      options={DAY_OPTIONS}
                      onChange={(e) => setPeriod(grade, "startDay", e.target.value)}
                    />
                    <HourSelect
                      aria-label={`${grade}학년 신청 시작 시각`}
                      placeholder="시각"
                      value={form.periods[grade].startHour}
                      options={HOUR_OPTIONS}
                      onChange={(e) => setPeriod(grade, "startHour", e.target.value)}
                    />
                    <RangeLabel>부터</RangeLabel>
                  </DayTime>
                  <DayTime>
                    <DaySelect
                      aria-label={`${grade}학년 신청 종료 요일`}
                      placeholder="요일"
                      value={form.periods[grade].endDay}
                      options={DAY_OPTIONS}
                      onChange={(e) => setPeriod(grade, "endDay", e.target.value)}
                    />
                    <HourSelect
                      aria-label={`${grade}학년 신청 종료 시각`}
                      placeholder="시각"
                      value={form.periods[grade].endHour}
                      options={HOUR_OPTIONS}
                      onChange={(e) => setPeriod(grade, "endHour", e.target.value)}
                    />
                    <RangeLabel>까지</RangeLabel>
                  </DayTime>
                </GradeRow>
              ))}
            </Card>

            <CardRow>
              <CardTitle as="label" htmlFor="schedule-seat-preset">
                열람실 좌석
              </CardTitle>
              <PresetSelect
                id="schedule-seat-preset"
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
                  ? "새 자동생성 일정을 아직 저장하지 않았습니다."
                  : "자동생성 일정의 변경사항이 있습니다!"
              }
              revertLabel={isNew ? "취소" : "되돌리기"}
              saveLabel={isNew ? "자동생성 일정 추가" : "변경사항 저장"}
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
