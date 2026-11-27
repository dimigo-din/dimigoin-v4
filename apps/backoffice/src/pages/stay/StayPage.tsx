import { useEffect, useState } from "react";
import styled from "styled-components";
import { getStay, type Stay } from "../../api/stay.ts";
import { Text, UISectionHeader, UIValueList } from "../../components/ui";
import {
  FillContainer,
  FitContainer,
  Section,
  Segment,
  Wrapper,
} from "../../layouts/MainLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { getErrorMessage } from "../../utils/error.ts";
import {
  formatDate,
  formatDateRange,
  formatDateTime,
  getStayStatus,
} from "../../utils/stayStatus.ts";
import { StayList } from "./StayList.tsx";

const HStack = styled.div`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
`;

const EmptyState = styled.div`
  height: 100%;
  min-height: 220px;

  display: flex;
  align-items: center;
  justify-content: center;
`;

const Group = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
`;

function StayPage() {
  const { showToast } = useToast();
  const [selectedStayId, setSelectedStayId] = useState<string | null>(null);
  const [currentStay, setCurrentStay] = useState<Stay | null>(null);
  const [isLoadingStay, setIsLoadingStay] = useState<boolean>(false);

  useEffect(() => {
    if (!selectedStayId) {
      setCurrentStay(null);
      return;
    }

    const loadStay = async () => {
      setIsLoadingStay(true);
      try {
        const stay = await getStay(selectedStayId);
        setCurrentStay(stay);
      } catch (e) {
        showToast(getErrorMessage(e, "잔류 일정을 불러오지 못했습니다."), "danger");
      } finally {
        setIsLoadingStay(false);
      }
    };

    loadStay();
  }, [selectedStayId]);

  const selectedStatus = getStayStatus(currentStay);

  return (
    <Wrapper>
      <Section $width="60%">
        <FitContainer color="Secondary">
          <HStack>
            <Text variant="body" weight="strong">
              {(() => {
                if (currentStay)
                  return `${currentStay.name} (${formatDateRange(currentStay.stay_from, currentStay.stay_to)})`;
                if (isLoadingStay) return "잔류 일정을 불러오는 중";
                return "잔류 일정을 선택해주세요";
              })()}
            </Text>
            {currentStay && <Segment color={selectedStatus.color}>{selectedStatus.label}</Segment>}
          </HStack>
        </FitContainer>

        {currentStay ? (
          <FillContainer>
            <Group>
              <UISectionHeader size="Small" leftIcon="calendar_month" title="신청기간" />
              {[1, 2, 3].map((grade) => {
                const period = currentStay.stay_apply_period_stay?.find((p) => p.grade === grade);
                return (
                  <UIValueList
                    key={grade}
                    subTitle={`${grade}학년`}
                    title={formatDateTime(period?.apply_start)}
                    content={`~ ${formatDateTime(period?.apply_end)}`}
                    tone={period ? "Outlined" : "Disabled"}
                  />
                );
              })}
            </Group>

            <Group>
              <UISectionHeader size="Small" leftIcon="home_work" title="잔류기간" />
              <UIValueList
                subTitle="기간"
                title={formatDate(currentStay.stay_from)}
                content={`~ ${formatDate(currentStay.stay_to)}`}
              />
            </Group>

            <Group>
              <UISectionHeader size="Small" leftIcon="chart" title="열람실 좌석" />
              <UIValueList tone="Disabled" title="기능 준비중" />
            </Group>
          </FillContainer>
        ) : (
          <FillContainer>
            <EmptyState>
              <Text color="secondary">
                {isLoadingStay ? "불러오는 중입니다." : "잔류 일정을 선택해주세요"}
              </Text>
            </EmptyState>
          </FillContainer>
        )}
      </Section>

      <Section $width="40%">
        <StayList onSelect={setSelectedStayId} />
      </Section>
    </Wrapper>
  );
}

export default StayPage;
