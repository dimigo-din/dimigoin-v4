import { useEffect, useState } from "react";
import styled from "styled-components";
import {
  deleteStay,
  deleteStaySchedule,
  getStay,
  getStayList,
  getStayPresetList,
  getStaySchedule,
  getStayScheduleList,
  type StayListItem,
  type StayPresetListItem,
  type StayScheduleDetail,
} from "../../api/stay.ts";
import Loading from "../../components/Loading.tsx";
import { UIButton, UIIcon, UISectionHeader } from "../../components/ui";
import { EmptyState } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { getErrorMessage } from "../../utils/error.ts";
import { formatDateRange, getStayStatus, type StayStatus } from "../../utils/stayStatus.ts";
import StayEditor, { stayStatusTone } from "./StayEditor.tsx";
import StayScheduleEditor, { scheduleSummary } from "./StayScheduleEditor.tsx";
import {
  activateOnKey,
  FormArea,
  List,
  ListArea,
  ListRow,
  RowBadge,
  RowButton,
  TitleBar,
  TitleText,
} from "./stayLayout.ts";

const Wrapper = styled.div`
  height: 100%;
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(22.5rem, 44%);
  gap: ${({ theme }) => theme.Component.Spacing[500]};
  padding: ${({ theme }) => theme.Component.Spacing[550]};

  @media (max-width: 1100px) {
    grid-template-columns: minmax(0, 1fr);
    height: auto;
    min-height: 100%;
    gap: ${({ theme }) => theme.Component.Spacing[400]};
    padding: ${({ theme }) => theme.Component.Spacing[300]};
  }
`;

const Column = styled.div`
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[500]};
`;

const Placeholder = styled(EmptyState)`
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
`;

type Selection = { kind: "stay" | "schedule"; id: string } | null;
type StayRowData = StayListItem & { status: StayStatus };

/**
 * 잔류 관리
 * - 오른쪽 위: 잔류 일정(회차) 목록
 * - 오른쪽 아래: 잔류 자동생성(매주 반복) 목록
 * - 왼쪽: 선택한 항목의 편집기
 */
function StayPage() {
  const { showToast } = useToast();

  const [stays, setStays] = useState<StayRowData[] | null>(null);
  const [schedules, setSchedules] = useState<StayScheduleDetail[] | null>(null);
  const [presets, setPresets] = useState<StayPresetListItem[]>([]);
  const [selection, setSelection] = useState<Selection>(null);
  const [isDirty, setIsDirty] = useState(false);

  const loadStays = async () => {
    try {
      const list = (await getStayList()).sort(
        (a, b) => new Date(b.stay_from).getTime() - new Date(a.stay_from).getTime(),
      );
      const details = await Promise.all(list.map((item) => getStay(item.id)));
      setStays(list.map((item, i) => ({ ...item, status: getStayStatus(details[i]) })));
    } catch (e) {
      setStays([]);
      showToast(getErrorMessage(e, "잔류 일정 목록을 불러오지 못했습니다."), "danger");
    }
  };

  const loadSchedules = async () => {
    try {
      const list = await getStayScheduleList();
      const details = await Promise.all(list.map((item) => getStaySchedule(item.id)));
      setSchedules(details.filter(Boolean));
    } catch (e) {
      setSchedules([]);
      showToast(getErrorMessage(e, "자동생성 일정 목록을 불러오지 못했습니다."), "danger");
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: 처음 한 번만 목록을 불러옴
  useEffect(() => {
    loadStays();
    loadSchedules();
    getStayPresetList()
      .then(setPresets)
      .catch((e) =>
        showToast(getErrorMessage(e, "좌석 배치 목록을 불러오지 못했습니다."), "danger"),
      );
  }, []);

  /** 편집 중인 내용을 버려도 되는지 확인 후 선택 변경 */
  const select = (next: Selection) => {
    if (next && selection && next.kind === selection.kind && next.id === selection.id) return;
    if (isDirty && !window.confirm("저장하지 않은 변경사항이 있습니다. 변경사항을 버릴까요?")) {
      return;
    }
    setIsDirty(false);
    setSelection(next);
  };

  const clearIfSelected = (kind: "stay" | "schedule", id: string) => {
    if (selection?.kind === kind && selection.id === id) {
      setIsDirty(false);
      setSelection(null);
    }
  };

  const removeStay = async (stay: StayListItem) => {
    if (!window.confirm(`'${stay.name}' 잔류 일정을 삭제하시겠습니까?`)) return;
    try {
      await deleteStay(stay.id);
      showToast("삭제했습니다.", "info");
      clearIfSelected("stay", stay.id);
      await loadStays();
    } catch (e) {
      showToast(getErrorMessage(e, "잔류 일정을 삭제하지 못했습니다."), "danger");
    }
  };

  const removeSchedule = async (schedule: StayScheduleDetail) => {
    if (
      !window.confirm(
        `'${schedule.name}' 자동생성 일정을 삭제하시겠습니까?\n이미 생성된 잔류 일정은 삭제되지 않습니다.`,
      )
    ) {
      return;
    }
    try {
      await deleteStaySchedule(schedule.id);
      showToast("삭제했습니다.", "info");
      clearIfSelected("schedule", schedule.id);
      await loadSchedules();
    } catch (e) {
      showToast(getErrorMessage(e, "자동생성 일정을 삭제하지 못했습니다."), "danger");
    }
  };

  const isSelected = (kind: "stay" | "schedule", id: string) =>
    selection?.kind === kind && selection.id === id;

  const cancelNew = () => {
    setIsDirty(false);
    setSelection(null);
  };

  return (
    <Wrapper>
      <Column>
        {selection?.kind === "stay" ? (
          <StayEditor
            key={`stay-${selection.id}`}
            id={selection.id}
            presets={presets}
            onDirtyChange={setIsDirty}
            onCancelNew={cancelNew}
            onSaved={(id) => {
              setIsDirty(false);
              setSelection({ kind: "stay", id });
              loadStays();
            }}
          />
        ) : selection?.kind === "schedule" ? (
          <StayScheduleEditor
            key={`schedule-${selection.id}`}
            id={selection.id}
            presets={presets}
            onDirtyChange={setIsDirty}
            onCancelNew={cancelNew}
            onSaved={(id) => {
              setIsDirty(false);
              setSelection({ kind: "schedule", id });
              loadSchedules();
            }}
          />
        ) : (
          <>
            <TitleBar>
              <TitleText>잔류 일정을 선택해주세요</TitleText>
            </TitleBar>
            <FormArea>
              <Placeholder>
                <UIIcon name="calendar_month" size={40} />
                오른쪽에서 잔류 일정이나 자동생성 일정을 선택하면 여기서 편집할 수 있습니다.
              </Placeholder>
            </FormArea>
          </>
        )}
      </Column>

      <Column>
        <ListArea>
          <UISectionHeader
            size="Small"
            leftIcon="calendar_month"
            title="잔류 관리"
            value={stays ? `${stays.length}건` : undefined}
          />
          <List>
            {stays === null ? (
              <Loading />
            ) : stays.length === 0 ? (
              <EmptyState>등록된 잔류 일정이 없습니다.</EmptyState>
            ) : (
              stays.map((stay) => (
                <ListRow
                  key={stay.id}
                  role="button"
                  tabIndex={0}
                  aria-current={isSelected("stay", stay.id) ? "true" : undefined}
                  $selected={isSelected("stay", stay.id)}
                  onClick={() => select({ kind: "stay", id: stay.id })}
                  onKeyDown={activateOnKey(() => select({ kind: "stay", id: stay.id }))}
                >
                  <span>
                    {stay.name} ({formatDateRange(stay.stay_from, stay.stay_to)})
                  </span>
                  <RowBadge tone={stayStatusTone[stay.status.color]}>{stay.status.label}</RowBadge>
                  <RowButton
                    size="Medium"
                    tone="Negative"
                    variant="Secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeStay(stay);
                    }}
                  >
                    삭제
                  </RowButton>
                </ListRow>
              ))
            )}
          </List>
          <UIButton
            fullWidth
            leadingIcon="add"
            disabled={isSelected("stay", "new")}
            onClick={() => select({ kind: "stay", id: "new" })}
          >
            잔류 일정 추가하기
          </UIButton>
        </ListArea>

        <ListArea>
          <UISectionHeader
            size="Small"
            leftIcon="replay"
            title="잔류 자동생성 관리"
            value={schedules ? `${schedules.length}건` : undefined}
          />
          <List>
            {schedules === null ? (
              <Loading />
            ) : schedules.length === 0 ? (
              <EmptyState>
                등록된 자동생성 일정이 없습니다.
                <br />
                매주 반복되는 잔류를 등록하면 자동으로 잔류 일정이 만들어집니다.
              </EmptyState>
            ) : (
              schedules.map((schedule) => (
                <ListRow
                  key={schedule.id}
                  role="button"
                  tabIndex={0}
                  aria-current={isSelected("schedule", schedule.id) ? "true" : undefined}
                  $selected={isSelected("schedule", schedule.id)}
                  onClick={() => select({ kind: "schedule", id: schedule.id })}
                  onKeyDown={activateOnKey(() => select({ kind: "schedule", id: schedule.id }))}
                >
                  <span>{schedule.name}</span>
                  <RowBadge tone="Grayscale">매주 {scheduleSummary(schedule)}</RowBadge>
                  <RowButton
                    size="Medium"
                    tone="Negative"
                    variant="Secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSchedule(schedule);
                    }}
                  >
                    삭제
                  </RowButton>
                </ListRow>
              ))
            )}
          </List>
          <UIButton
            fullWidth
            tone="Grayscale"
            variant="Secondary"
            leadingIcon="add"
            disabled={isSelected("schedule", "new")}
            onClick={() => select({ kind: "schedule", id: "new" })}
          >
            자동생성 일정 추가하기
          </UIButton>
        </ListArea>
      </Column>
    </Wrapper>
  );
}

export default StayPage;
