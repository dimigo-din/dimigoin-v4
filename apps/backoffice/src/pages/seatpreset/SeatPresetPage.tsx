import { useEffect, useState } from "react";
import styled from "styled-components";
import {
  deleteStayPreset,
  getSeatLayout,
  getStayPresetList,
  type SeatLayout,
  type StayPresetListItem,
} from "../../api/stay.ts";
import Loading from "../../components/Loading.tsx";
import { UIButton, UIIcon, UISectionHeader } from "../../components/ui";
import { EmptyState } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { getErrorMessage } from "../../utils/error.ts";
import {
  activateOnKey,
  FormArea,
  List,
  ListArea,
  ListRow,
  RowButton,
  TitleBar,
  TitleText,
} from "../stay/stayLayout.ts";
import SeatPresetEditor from "./SeatPresetEditor.tsx";

const Wrapper = styled.div`
  height: 100%;
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(18.75rem, 30%);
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

/**
 * 열람실 좌석 배치(프리셋) 관리
 * - 왼쪽: 구역(1~3학년 남/여)별 좌석 지정
 * - 오른쪽: 프리셋 목록 · 추가
 */
function SeatPresetPage() {
  const { showToast } = useToast();

  const [presets, setPresets] = useState<StayPresetListItem[] | null>(null);
  const [layout, setLayout] = useState<SeatLayout | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  const loadPresets = async () => {
    try {
      setPresets(await getStayPresetList());
    } catch (e) {
      setPresets([]);
      showToast(getErrorMessage(e, "좌석 배치 목록을 불러오지 못했습니다."), "danger");
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: 처음 한 번만 불러옴
  useEffect(() => {
    loadPresets();
    getSeatLayout()
      .then(setLayout)
      .catch((e) =>
        showToast(getErrorMessage(e, "열람실 좌석 정보를 불러오지 못했습니다."), "danger"),
      );
  }, []);

  const select = (id: string | null) => {
    if (id === selectedId) return;
    if (isDirty && !window.confirm("저장하지 않은 변경사항이 있습니다. 변경사항을 버릴까요?")) {
      return;
    }
    setIsDirty(false);
    setSelectedId(id);
  };

  const remove = async (preset: StayPresetListItem) => {
    if (
      !window.confirm(
        `'${preset.name}' 좌석 배치를 삭제하시겠습니까?\n이 배치를 쓰는 잔류 일정이 있으면 삭제되지 않을 수 있습니다.`,
      )
    ) {
      return;
    }
    try {
      await deleteStayPreset(preset.id);
      showToast("삭제했습니다.", "info");
      if (selectedId === preset.id) {
        setIsDirty(false);
        setSelectedId(null);
      }
      await loadPresets();
    } catch (e) {
      showToast(getErrorMessage(e, "좌석 배치를 삭제하지 못했습니다."), "danger");
    }
  };

  return (
    <Wrapper>
      <Column>
        {selectedId && layout ? (
          <SeatPresetEditor
            key={selectedId}
            id={selectedId}
            layout={layout}
            onDirtyChange={setIsDirty}
            onCancelNew={() => {
              setIsDirty(false);
              setSelectedId(null);
            }}
            onSaved={(id) => {
              setIsDirty(false);
              setSelectedId(id);
              loadPresets();
            }}
          />
        ) : (
          <>
            <TitleBar>
              <TitleText>좌석 배치를 선택해주세요</TitleText>
            </TitleBar>
            <FormArea>
              {selectedId && !layout ? (
                <Loading />
              ) : (
                <Placeholder>
                  <UIIcon name="chart" size={40} />
                  오른쪽에서 좌석 배치를 선택하거나 새로 추가하면, 1~3학년 남/여 구역별로 열람실
                  좌석을 지정할 수 있습니다.
                </Placeholder>
              )}
            </FormArea>
          </>
        )}
      </Column>

      <Column>
        <ListArea>
          <UISectionHeader
            size="Small"
            leftIcon="chart"
            title="좌석 배치 목록"
            value={presets ? `${presets.length}개` : undefined}
          />
          <List>
            {presets === null ? (
              <Loading />
            ) : presets.length === 0 ? (
              <EmptyState>등록된 좌석 배치가 없습니다.</EmptyState>
            ) : (
              presets.map((preset) => (
                <ListRow
                  key={preset.id}
                  role="button"
                  tabIndex={0}
                  aria-current={preset.id === selectedId ? "true" : undefined}
                  $selected={preset.id === selectedId}
                  onClick={() => select(preset.id)}
                  onKeyDown={activateOnKey(() => select(preset.id))}
                >
                  <span>{preset.name}</span>
                  <RowButton
                    size="Medium"
                    tone="Negative"
                    variant="Secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      remove(preset);
                    }}
                  >
                    삭제
                  </RowButton>
                </ListRow>
              ))
            )}
          </List>
          <UIButton
            size="Large"
            fullWidth
            leadingIcon="add"
            disabled={selectedId === "new"}
            onClick={() => select("new")}
          >
            좌석 배치 추가하기
          </UIButton>
        </ListArea>
      </Column>
    </Wrapper>
  );
}

export default SeatPresetPage;
