import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { getMealTimeline, type MealTimelineData } from "../../api/dienen.ts";
import { UIButton, UIHeader, UIInput, UISectionHeader, UIValueList } from "../../components/ui";
import { EmptyState, PageContainer, Panel, Toolbar } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";

const GradeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.Component.Spacing[300]};

  @media (max-width: 1100px) {
    grid-template-columns: 1fr;
  }
`;

const DateInput = styled(UIInput)`
  width: 240px;

  @media (max-width: 900px) {
    width: 100%;
  }
`;

function getErrorMessage(e: unknown): string {
  const err = e as { response?: { data?: { error?: { message?: string } | string } } };
  if (typeof err?.response?.data?.error === "string") return err.response.data.error;
  return err?.response?.data?.error?.message || "급식 시간 조회에 실패했습니다.";
}

export default function DienenTimePage() {
  const { showToast } = useToast();
  const [date, setDate] = useState<string>(
    new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }),
  );
  const [isLoading, setIsLoading] = useState(false);
  const [timeline, setTimeline] = useState<MealTimelineData | null>(null);

  const grades = useMemo(() => [1, 2, 3] as const, []);

  const fetchTimeline = async () => {
    setIsLoading(true);
    try {
      const data = await getMealTimeline(date);
      setTimeline(data);
    } catch (e) {
      console.error(e);
      showToast(getErrorMessage(e), "danger");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTimeline();
  }, []);

  return (
    <PageContainer>
      <Panel>
        <UIHeader
          size="Small"
          title="급식 시간 조회"
          content="조회 날짜를 선택하면 해당 주 급식 시간표를 불러옵니다."
        />
        <Toolbar>
          <DateInput
            type="date"
            leadingIcon="calendar_today"
            aria-label="조회 날짜"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <UIButton leadingIcon="search" onClick={fetchTimeline} disabled={isLoading}>
            조회
          </UIButton>
        </Toolbar>
      </Panel>

      <GradeGrid>
        {grades.map((grade) => {
          const items = timeline?.[grade] || [];
          return (
            <Panel key={grade}>
              <UISectionHeader
                size="Small"
                title={`${grade}학년`}
                value={`${items.length}개`}
                titleAs="h3"
              />
              {items.length === 0 ? (
                <EmptyState>
                  {isLoading ? "불러오는 중..." : "등록된 급식 시간이 없습니다."}
                </EmptyState>
              ) : (
                items.map((item, index) => (
                  <UIValueList
                    key={`${item.time}-${index}`}
                    tone={item.delayed_time ? "Active" : "Outlined"}
                    title={item.delayed_time ?? item.time}
                    subTitle={item.delayed_time ? `${item.time}에서 지연` : undefined}
                    content={`${item.class.join(", ")}반`}
                  />
                ))
              )}
            </Panel>
          );
        })}
      </GradeGrid>
    </PageContainer>
  );
}
