import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { delayMealTimeline, getMealTimeline, type MealTimelineData } from "../../api/dienen.ts";
import {
  UIActionButton,
  UIButton,
  UIDivider,
  UIField,
  UIHeader,
  UIIconButton,
  UIInputField,
  UIOption,
  UISectionHeader,
} from "../../components/ui";
import { EmptyState, PageContainer, Panel } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { typo } from "../../styles/mixins.ts";

const Content = styled(Panel)`
  @media (max-width: 900px) {
    flex: 1;
  }
`;

const TimeList = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.Component.Spacing[200]};

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const Counter = styled.div`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
`;

const CounterValue = styled.output`
  min-width: 64px;
  text-align: center;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Headline", "strong")}
`;

const ActionSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[400]};
  margin-top: auto;
`;

function getErrorMessage(e: unknown): string {
  const err = e as { response?: { data?: { error?: { message?: string } | string } } };
  if (typeof err?.response?.data?.error === "string") return err.response.data.error;
  return err?.response?.data?.error?.message || "급식 시간 미루기에 실패했습니다.";
}

function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const normalized = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  const nh = Math.floor(normalized / 60);
  const nm = normalized % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

type FlatTimeOption = {
  time: string;
  meta: string;
};

function flattenTimeline(data: MealTimelineData): FlatTimeOption[] {
  const map = new Map<string, string[]>();

  ([1, 2, 3] as const).forEach((grade) => {
    (data[grade] || []).forEach((item) => {
      const current = map.get(item.time) || [];
      current.push(`${grade}학년(${item.class.join(",")}반)`);
      map.set(item.time, current);
    });
  });

  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([time, gradeMeta]) => ({ time, meta: gradeMeta.join(" / ") }));
}

export default function DienenDelayTimePage() {
  const { showToast } = useToast();
  const [timeline, setTimeline] = useState<MealTimelineData | null>(null);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [delayMinutes, setDelayMinutes] = useState(5);
  const [delayReason, setDelayReason] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const timeOptions = useMemo(() => flattenTimeline(timeline || {}), [timeline]);

  const toggleSource = (time: string) => {
    setSelectedSources((prev) =>
      prev.includes(time) ? prev.filter((t) => t !== time) : [...prev, time],
    );
  };

  const updateMinutes = (delta: number) => {
    setDelayMinutes((prev) => Math.min(120, Math.max(1, prev + delta)));
  };

  const loadTodayTimeline = async () => {
    setIsLoading(true);
    try {
      const today = new Date().toLocaleDateString("sv-SE", {
        timeZone: "Asia/Seoul",
      });
      const data = await getMealTimeline(today);
      setTimeline(data);
    } catch (e) {
      console.error(e);
      showToast(getErrorMessage(e), "danger");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTodayTimeline();
  }, []);

  const submit = async () => {
    if (selectedSources.length === 0) {
      showToast("미룰 급식 시간을 선택해주세요.", "warning");
      return;
    }

    if (!delayMinutes || delayMinutes < 1) {
      showToast("미루기 분은 1분 이상이어야 합니다.", "warning");
      return;
    }

    setIsLoading(true);
    try {
      let successCount = 0;
      let failCount = 0;

      for (const source of selectedSources) {
        try {
          const dest = addMinutes(source, delayMinutes);
          await delayMealTimeline({
            source,
            dest,
            description: delayReason || "급식 시간이 미뤄졌습니다.",
          });
          successCount++;
        } catch (e) {
          console.error(`Failed to delay ${source}:`, e);
          failCount++;
        }
      }

      if (successCount > 0) {
        showToast(
          `${successCount}개 급식 시간이 미뤄졌습니다.${failCount > 0 ? ` (${failCount}개 실패)` : ""}`,
          failCount > 0 ? "warning" : "info",
        );
      } else {
        showToast("급식 시간 미루기에 실패했습니다.", "danger");
      }

      setSelectedSources([]);
      await loadTodayTimeline();
    } catch (e) {
      console.error(e);
      showToast(getErrorMessage(e), "danger");
    } finally {
      setIsLoading(false);
    }
  };

  const summary =
    selectedSources.length > 0
      ? `${selectedSources.map((src) => `${src} → ${addMinutes(src, delayMinutes)}`).join(", ")} (${selectedSources.length}개 시간대, ${delayMinutes}분 미루기)`
      : "시간을 먼저 선택해주세요.";

  return (
    <PageContainer>
      <Content>
        <UIHeader
          size="Small"
          title="급식 시간 미루기"
          content="오늘 급식 시간표에서 시간을 선택하고, 몇 분 미룰지 지정합니다. 여러 시간대를 선택할 수 있습니다."
        />

        <UISectionHeader
          size="Small"
          leftIcon="schedule"
          title="오늘 급식 시간"
          value={selectedSources.length > 0 ? `${selectedSources.length}개 선택` : undefined}
          trailing={
            <UIButton
              size="Small"
              tone="Grayscale"
              variant="Secondary"
              leadingIcon="replay"
              onClick={loadTodayTimeline}
              disabled={isLoading}
            >
              다시 불러오기
            </UIButton>
          }
        />

        {timeOptions.length === 0 ? (
          <EmptyState>
            {isLoading ? "오늘 시간표를 불러오는 중..." : "오늘 등록된 급식 시간이 없습니다."}
          </EmptyState>
        ) : (
          <TimeList>
            {timeOptions.map((item) => (
              <UIOption
                key={item.time}
                active={selectedSources.includes(item.time)}
                label={item.time}
                subLabel={item.meta}
                onClick={() => toggleSource(item.time)}
              />
            ))}
          </TimeList>
        )}

        <ActionSection>
          <UIDivider />
          <UIField title="미룰 시간">
            <Counter>
              <UIIconButton
                icon="remove"
                tone="Grayscale"
                aria-label="1분 줄이기"
                onClick={() => updateMinutes(-1)}
                disabled={delayMinutes <= 1}
              />
              <CounterValue aria-live="polite">{delayMinutes}분</CounterValue>
              <UIIconButton
                icon="add"
                tone="Grayscale"
                aria-label="1분 늘리기"
                onClick={() => updateMinutes(1)}
                disabled={delayMinutes >= 120}
              />
            </Counter>
          </UIField>

          <UIInputField
            title="미루기 사유"
            subLabel="비워두면 '급식 시간이 미뤄졌습니다.' 로 안내됩니다."
            placeholder="미루기 사유 (선택사항)"
            value={delayReason}
            onChange={(e) => setDelayReason(e.target.value)}
            onClear={() => setDelayReason("")}
            disabled={isLoading}
          />

          <UIActionButton
            primary={{
              label: "미루기 적용",
              onClick: submit,
              disabled: isLoading || selectedSources.length === 0,
            }}
            subLabel={summary}
          />
        </ActionSection>
      </Content>
    </PageContainer>
  );
}
