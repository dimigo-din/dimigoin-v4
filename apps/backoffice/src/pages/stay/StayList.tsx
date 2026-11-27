import { useEffect, useState } from "react";
import styled from "styled-components";
import { deleteStay, getStay, getStayList, type StayListItem } from "../../api/stay.ts";
import { Text, UIButton, UISectionHeader } from "../../components/ui";
import { FillContainer, Segment } from "../../layouts/MainLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { interaction } from "../../styles/mixins.ts";
import { getErrorMessage } from "../../utils/error.ts";
import { formatDateRange, getStayStatus, type StayStatus } from "../../utils/stayStatus.ts";

const ScheduleButton = styled.div<{ $selected?: boolean }>`
  min-height: 56px;

  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[300]};

  padding: ${({ theme }) => `${theme.Component.Spacing[200]} ${theme.Component.Spacing[400]} ${theme.Component.Spacing[200]} ${theme.Component.Spacing[500]}`};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  cursor: pointer;

  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  box-shadow: inset 0 0 0 ${({ $selected }) => ($selected ? "2px" : "1px")}
    ${({ theme, $selected }) => ($selected ? theme.Colors.Core.Brand.Primary : theme.Colors.Line.Outline)};
  ${interaction()}
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  flex-shrink: 0;
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
`;

const Footer = styled.div`
  padding: ${({ theme }) => `0 ${theme.Component.Spacing[550]} ${theme.Component.Spacing[550]}`};
`;

type StayListItemWithStatus = StayListItem & { status: StayStatus };

type StayListProps = {
  onSelect: (id: string | null) => void;
};

export function StayList({ onSelect }: StayListProps) {
  const { showToast } = useToast();
  const [stayList, setStayList] = useState<StayListItemWithStatus[]>([]);
  const [selectedStayId, setSelectedStayId] = useState<string | null>(null);

  const updateScreen = async () => {
    try {
      const list = (await getStayList()).sort(
        (a, b) => new Date(a.stay_from).getTime() - new Date(b.stay_from).getTime(),
      );
      const stays = await Promise.all(list.map((item) => getStay(item.id)));
      const nextStayList = list.map((item, i) => ({ ...item, status: getStayStatus(stays[i]) }));
      setStayList(nextStayList);
      let isStayDeleted = false;
      setSelectedStayId((previous) => {
        if (!previous) return null;
        if (nextStayList.some((stay) => stay.id === previous)) return previous;
        isStayDeleted = true;
        return null;
      });
      if (isStayDeleted) {
        onSelect(null);
        showToast("선택된 잔류 일정이 존재하지 않습니다.", "danger");
      }
    } catch (e) {
      showToast(getErrorMessage(e, "잔류 일정 목록을 불러오지 못했습니다."), "danger");
    }
  };

  useEffect(() => {
    updateScreen();
  }, []);

  const handleSelect = (id: string) => {
    setSelectedStayId(id);
    onSelect(id);
  };

  const handleDeleteStay = async (id: string) => {
    if (!window.confirm("정말 삭제하시겠습니까?")) return;

    try {
      await deleteStay(id);
      showToast("삭제했습니다.", "info");
      await updateScreen();
    } catch (e) {
      showToast(getErrorMessage(e, "잔류 일정을 삭제하지 못했습니다."), "danger");
    }
  };

  return (
    <FillContainer padding="0">
      <FillContainer>
        <UISectionHeader
          size="Small"
          leftIcon="calendar_month"
          title="잔류 일정 목록"
          value={`${stayList.length}건`}
        />
        <List>
          {stayList.length === 0 ? (
            <Text color="secondary">등록된 잔류 일정이 없습니다.</Text>
          ) : (
            stayList.map((stay) => {
              const selected = stay.id === selectedStayId;
              return (
                <ScheduleButton
                  key={stay.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected}
                  $selected={selected}
                  onClick={() => handleSelect(stay.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelect(stay.id);
                    }
                  }}
                >
                  <Text variant="callout" weight={selected ? "strong" : "regular"}>
                    {stay.name} ({formatDateRange(stay.stay_from, stay.stay_to)})
                  </Text>
                  <Actions>
                    <Segment color={stay.status.color}>{stay.status.label}</Segment>
                    <UIButton
                      size="Small"
                      tone="Negative"
                      variant="Secondary"
                      leadingIcon="delete"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleDeleteStay(stay.id);
                      }}
                    >
                      삭제
                    </UIButton>
                  </Actions>
                </ScheduleButton>
              );
            })
          )}
        </List>
      </FillContainer>

      <Footer>
        <UIButton
          size="Large"
          fullWidth
          leadingIcon="add"
          onClick={() => showToast("잔류 일정 추가 기능은 아직 연결되지 않았습니다.", "warning")}
        >
          잔류 일정 추가하기
        </UIButton>
      </Footer>
    </FillContainer>
  );
}
