import { useEffect, useState } from "react";
import styled from "styled-components";
import {
  deleteFrigoPeriod,
  type FrigoPeriod,
  getFrigoPeriods,
  setFrigoPeriod,
} from "../../api/frigo.ts";
import Loading from "../../components/Loading.tsx";
import UnsavedChangesBar from "../../components/UnsavedChangesBar.tsx";
import { UITextButton } from "../../components/ui";
import { useToast } from "../../providers/ToastProvider.tsx";
import { getErrorMessage } from "../../utils/error.ts";
import {
  Card,
  CardHint,
  CardTitle,
  DAY_OPTIONS,
  DaySelect,
  DayTime,
  FormArea,
  GradeLabel,
  GradeRow,
  HOUR_OPTIONS,
  HourSelect,
  RangeLabel,
  RowBadge,
  TitleBar,
  TitleText,
} from "../stay/stayLayout.ts";

const GRADES = [1, 2, 3] as const;
type Grade = (typeof GRADES)[number];

/** 백엔드는 0~24시를 받으므로 종료 시각에는 24:00 도 둡니다. */
const END_HOUR_OPTIONS = [...HOUR_OPTIONS, { label: "24:00", value: "24" }];

type PeriodForm = { startDay: string; startHour: string; endDay: string; endHour: string };
type Form = Record<Grade, PeriodForm>;

const emptyPeriod = (): PeriodForm => ({ startDay: "", startHour: "", endDay: "", endHour: "" });

const formOf = (periods: FrigoPeriod[]): Form => {
  const form = { 1: emptyPeriod(), 2: emptyPeriod(), 3: emptyPeriod() } as Form;
  for (const p of periods) {
    if (!GRADES.includes(p.grade as Grade)) continue;
    form[p.grade as Grade] = {
      startDay: String(p.apply_start_day),
      startHour: String(p.apply_start_hour),
      endDay: String(p.apply_end_day),
      endHour: String(p.apply_end_hour),
    };
  }
  return form;
};

const isEmpty = (p: PeriodForm) => !p.startDay && !p.startHour && !p.endDay && !p.endHour;
const isFilled = (p: PeriodForm) => !!(p.startDay && p.startHour && p.endDay && p.endHour);

/** 한 주(일요일 시작) 안에서의 위치. 백엔드도 일요일 기준 주로 계산합니다. */
const weekKey = (day: string, hour: string) => Number(day) * 24 + Number(hour);

const validate = (form: Form): string | null => {
  for (const grade of GRADES) {
    const p = form[grade];
    if (isEmpty(p)) continue;
    if (!isFilled(p)) return `${grade}학년 신청 기간의 요일과 시각을 모두 선택해주세요.`;
    if (weekKey(p.startDay, p.startHour) >= weekKey(p.endDay, p.endHour)) {
      return `${grade}학년 신청 기간의 시작이 끝보다 늦습니다. (한 주는 일요일부터 시작합니다)`;
    }
  }
  return null;
};

const Wrapper = styled.div`
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[500]};
  padding: ${({ theme }) => theme.Component.Spacing[550]};

  @media (max-width: 1100px) {
    height: auto;
    min-height: 100%;
    gap: ${({ theme }) => theme.Component.Spacing[400]};
    padding: ${({ theme }) => theme.Component.Spacing[300]};
  }
`;

const RowEnd = styled.span`
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
`;

/** 금요귀가 관리: 학년별 매주 신청 가능 기간 설정 */
function FrigoPeriodPage() {
  const { showToast } = useToast();

  const [periods, setPeriods] = useState<FrigoPeriod[] | null>(null);
  const [form, setForm] = useState<Form>(() => formOf([]));
  const [isSaving, setIsSaving] = useState(false);

  const load = async () => {
    try {
      const data = await getFrigoPeriods();
      setPeriods(data);
      setForm(formOf(data));
    } catch (e) {
      setPeriods([]);
      showToast(getErrorMessage(e, "금요귀가 신청 기간을 불러오지 못했습니다."), "danger");
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: 처음 한 번만 불러옴
  useEffect(() => {
    load();
  }, []);

  const saved = formOf(periods ?? []);
  const changed = (grade: Grade) => JSON.stringify(form[grade]) !== JSON.stringify(saved[grade]);
  const isDirty = periods !== null && GRADES.some(changed);

  const setPeriod = (grade: Grade, key: keyof PeriodForm, value: string) =>
    setForm((f) => ({ ...f, [grade]: { ...f[grade], [key]: value } }));

  const save = async () => {
    const error = validate(form);
    if (error) {
      showToast(error, "warning");
      return;
    }
    setIsSaving(true);
    try {
      for (const grade of GRADES) {
        if (!changed(grade)) continue;
        const p = form[grade];
        if (isEmpty(p)) {
          const existing = periods?.find((x) => x.grade === grade);
          if (existing) await deleteFrigoPeriod(existing.id);
        } else {
          await setFrigoPeriod({
            grade,
            apply_start_day: Number(p.startDay),
            apply_start_hour: Number(p.startHour),
            apply_end_day: Number(p.endDay),
            apply_end_hour: Number(p.endHour),
          });
        }
      }
      showToast("변경사항을 저장했습니다.", "info");
    } catch (e) {
      showToast(getErrorMessage(e, "금요귀가 신청 기간을 저장하지 못했습니다."), "danger");
    } finally {
      await load();
      setIsSaving(false);
    }
  };

  return (
    <Wrapper>
      <TitleBar>
        <TitleText>금요귀가 신청 기간</TitleText>
      </TitleBar>

      <FormArea aria-label="금요귀가 신청 기간 편집">
        {periods === null ? (
          <Loading />
        ) : (
          <>
            <Card>
              <CardTitle>매주 신청 가능 기간</CardTitle>
              <CardHint>
                학생은 매주 이 기간에만 금요귀가를 신청할 수 있습니다. 한 주는 일요일부터 계산하며,
                기간을 비워 둔 학년은 신청할 수 없습니다.
              </CardHint>
              {GRADES.map((grade) => {
                const p = form[grade];
                return (
                  <GradeRow key={grade}>
                    <GradeLabel>{grade}학년</GradeLabel>
                    <DayTime>
                      <DaySelect
                        aria-label={`${grade}학년 신청 시작 요일`}
                        placeholder="요일"
                        value={p.startDay}
                        options={DAY_OPTIONS}
                        onChange={(e) => setPeriod(grade, "startDay", e.target.value)}
                      />
                      <HourSelect
                        aria-label={`${grade}학년 신청 시작 시각`}
                        placeholder="시각"
                        value={p.startHour}
                        options={HOUR_OPTIONS}
                        onChange={(e) => setPeriod(grade, "startHour", e.target.value)}
                      />
                      <RangeLabel>부터</RangeLabel>
                    </DayTime>
                    <DayTime>
                      <DaySelect
                        aria-label={`${grade}학년 신청 종료 요일`}
                        placeholder="요일"
                        value={p.endDay}
                        options={DAY_OPTIONS}
                        onChange={(e) => setPeriod(grade, "endDay", e.target.value)}
                      />
                      <HourSelect
                        aria-label={`${grade}학년 신청 종료 시각`}
                        placeholder="시각"
                        value={p.endHour}
                        options={END_HOUR_OPTIONS}
                        onChange={(e) => setPeriod(grade, "endHour", e.target.value)}
                      />
                      <RangeLabel>까지</RangeLabel>
                    </DayTime>
                    <RowEnd>
                      {isEmpty(p) ? (
                        <RowBadge tone="Grayscale">신청 불가</RowBadge>
                      ) : (
                        <UITextButton
                          size="Large"
                          tone="Negative"
                          onClick={() => setForm((f) => ({ ...f, [grade]: emptyPeriod() }))}
                        >
                          기간 삭제
                        </UITextButton>
                      )}
                    </RowEnd>
                  </GradeRow>
                );
              })}
            </Card>

            <UnsavedChangesBar
              visible={isDirty}
              message="금요귀가 신청 기간의 변경사항이 있습니다!"
              revertLabel="되돌리기"
              saveLabel="변경사항 저장"
              saving={isSaving}
              onRevert={() => setForm(formOf(periods))}
              onSave={save}
            />
          </>
        )}
      </FormArea>
    </Wrapper>
  );
}

export default FrigoPeriodPage;
