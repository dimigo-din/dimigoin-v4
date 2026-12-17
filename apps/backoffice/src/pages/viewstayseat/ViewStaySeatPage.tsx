import { format } from "date-fns";
import { useEffect, useState } from "react";
import styled, { useTheme } from "styled-components";
import {
  getSeatLayout,
  getStay,
  getStayApply,
  getStayList,
  type SeatLayout,
  type Stay,
  type StayApply,
  type StayListItem,
} from "../../api/stay.ts";
import { UIButton, UISectionHeader, UISelectField } from "../../components/ui";
import { EmptyState, Panel } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { typo } from "../../styles/mixins.ts";
import { seatLayoutToPng } from "../../utils/seatLayout2png.ts";

const Wrapper = styled.div`
  height: 100%;
  width: 100%;

  display: flex;
  align-items: stretch;
  gap: ${({ theme }) => theme.Component.Spacing[550]};
  padding: ${({ theme }) => theme.Component.Spacing[550]};

  @media (max-width: 1200px) {
    gap: ${({ theme }) => theme.Component.Spacing[400]};
    padding: ${({ theme }) => theme.Component.Spacing[400]};
  }

  @media (max-width: 900px) {
    height: auto;
    min-height: 100%;
    flex-direction: column;
    padding: ${({ theme }) => theme.Component.Spacing[300]};
  }
`;

const StayApplyContainer = styled.div`
  height: 100%;
  width: 65%;
  min-width: 0;

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding: ${({ theme }) => theme.Component.Spacing[300]};

  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};

  @media (max-width: 900px) {
    width: 100%;
    height: auto;
    min-height: 22.5rem;
  }
`;

const ControllerContainer = styled.div`
  flex: 1;
  min-width: 0;

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[400]};
  overflow-y: auto;

  @media (max-width: 900px) {
    flex: 0 0 auto;
    overflow: visible;
  }
`;

const SeatBox = styled.div`
  --seat-w: max(4.5dvw, 3.25rem);
  --seat-h: max(3.5dvw, 3.75rem);

  flex: 0 0 auto;
  height: 100%;
  width: 100%;
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  overflow: auto;
`;

const SeatRow = styled.div`
  white-space: nowrap;

  > div {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    white-space: pre-line;

    width: var(--seat-w);
    height: var(--seat-h);
    padding: ${({ theme }) => theme.Component.Spacing[100]};
    margin: ${({ theme }) => theme.Component.Spacing[100]};

    background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.Colors.Line.Outline};
    border-radius: ${({ theme }) => theme.Component.Radius[300]};

    text-align: center;
    color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
    ${typo("Caption", "regular")}
  }

  > div.taken-1 {
    color: ${({ theme }) => theme.Colors.Solid.Blue};
    background-color: ${({ theme }) => theme.Colors.Solid.Translucent.Blue};
    box-shadow: none;
  }

  > div.taken-2 {
    color: ${({ theme }) => theme.Colors.Solid.Purple};
    background-color: ${({ theme }) => theme.Colors.Solid.Translucent.Purple};
    box-shadow: none;
  }

  > div.taken-3 {
    color: ${({ theme }) => theme.Colors.Solid.Pink};
    background-color: ${({ theme }) => theme.Colors.Solid.Translucent.Pink};
    box-shadow: none;
  }
`;

const Legend = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
  ${typo("Footnote", "regular")}

  > span {
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.Component.Spacing[100]};
  }

  > span::before {
    content: "";
    width: 0.625rem;
    height: 0.625rem;
    border-radius: ${({ theme }) => theme.Component.Radius[100]};
    background-color: var(--legend);
  }
`;

const SeatDivider = styled.div`
  height: 1px;
  margin: ${({ theme }) => `${theme.Component.Spacing[200]} 0 ${theme.Component.Spacing[400]}`};
  background-color: ${({ theme }) => theme.Colors.Line.Divider};
`;

function ViewStaySeatPage() {
  const { showToast } = useToast();
  const theme = useTheme();

  const [stayList, setStayList] = useState<StayListItem[] | null>(null);
  const [currentStayIndex, setCurrentStayIndex] = useState<number>(0);
  const [currentStay, setCurrentStay] = useState<Stay | null>(null);
  const [stayApplies, setStayApplies] = useState<StayApply[] | null>(null);
  const [seatLayout, setSeatLayout] = useState<SeatLayout | null>(null);

  const updateScreen = async () => {
    getStayList()
      .then((res1) => {
        const now = new Date();
        setStayList(
          res1.sort((a, b) => {
            const dateA = new Date(a.stay_from);
            const dateB = new Date(b.stay_from);

            const isAfterA = dateA >= now;
            const isAfterB = dateB >= now;

            if (isAfterA && !isAfterB) return -1;
            if (!isAfterA && isAfterB) return 1;

            return dateA.getTime() - dateB.getTime();
          }),
        );

        if (res1.length > 0) {
          getStay(res1[currentStayIndex].id)
            .then((res3) => {
              setCurrentStay(res3);
            })
            .catch((e) => {
              showToast(e.response.data.error.message || e.response.data.error, "danger");
            });

          getStayApply(res1[currentStayIndex].id)
            .then((res2) => {
              setStayApplies(
                res2.sort((a, b) => {
                  return (
                    a.user.grade - b.user.grade ||
                    a.user.class - b.user.class ||
                    a.user.number - b.user.number
                  );
                }),
              );
            })
            .catch((e) => {
              showToast(e.response.data.error.message || e.response.data.error, "danger");
            });
        }
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const downloadImage = async () => {
    if (!currentStay || !seatLayout || !stayApplies) {
      showToast("좌석 배치도를 불러오는 중입니다...", "warning");
      return;
    }

    try {
      const dataUrl = await seatLayoutToPng(seatLayout, currentStay, stayApplies);

      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${currentStay.name} (${format(new Date(currentStay.stay_from), "MM-dd")}~${format(new Date(currentStay.stay_to), "MM-dd")}).png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showToast("좌석 배치도를 성공적으로 내보냈습니다!", "info");
    } catch (error) {
      console.error("이미지 내보내기 실패:", error);
      showToast("이미지 내보내기에 실패했습니다.", "danger");
    }
  };

  useEffect(() => {
    getSeatLayout()
      .then(setSeatLayout)
      .catch((e) => {
        showToast(
          e.response?.data?.error?.message ||
            e.response?.data?.error ||
            "좌석 레이아웃을 불러오지 못했습니다.",
          "danger",
        );
      });
  }, []);

  useEffect(() => {
    updateScreen();
  }, [currentStayIndex]);

  return (
    <Wrapper>
      <StayApplyContainer>
        <UISectionHeader
          size="Small"
          leftIcon="chart"
          title="열람실 좌석 배치도"
          trailing={
            <Legend aria-label="학년별 색상">
              <span style={{ ["--legend" as string]: theme.Colors.Solid.Blue }}>1학년</span>
              <span style={{ ["--legend" as string]: theme.Colors.Solid.Purple }}>2학년</span>
              <span style={{ ["--legend" as string]: theme.Colors.Solid.Pink }}>3학년</span>
            </Legend>
          }
        />
        {currentStay && (
          <SeatBox>
            {seatLayout ? (
              (() => {
                const renderSection = (columns: { name: string; max_row: number }[]) => {
                  const grouped: { name: string; max_row: number }[][] = [];
                  for (let i = 0; i < columns.length; i += 2) {
                    grouped.push(columns.slice(i, i + 2));
                  }
                  return grouped.map((group, idx) => (
                    <div key={idx} style={{ marginBottom: "1rem" }}>
                      {group.map((col) => {
                        const row = Array.from(
                          { length: col.max_row },
                          (_, i) => `${col.name}${i + 1}`,
                        );
                        return (
                          <SeatRow key={col.name}>
                            {row.map((seat, seatIdx) => {
                              const taken = stayApplies?.find(
                                (sapply) => sapply.stay_seat === seat,
                              );
                              return (
                                <div
                                  id={seat}
                                  className={taken ? `taken-${taken.user.grade}` : "notTaken"}
                                  key={seat}
                                  style={{
                                    marginRight:
                                      (seatIdx + 1) % 9 === 0 && seatIdx !== row.length - 1
                                        ? "1.25rem"
                                        : undefined,
                                  }}
                                >
                                  {seat}
                                  <br />
                                  {taken
                                    ? `${taken.user.grade}${taken.user.class}${("0" + taken.user.number).slice(-2)}`
                                    : ""}
                                  <br />
                                  {taken ? `${taken.user.name.replace(/[0-9]/g, "")}` : ""}
                                  <br />
                                </div>
                              );
                            })}
                          </SeatRow>
                        );
                      })}
                    </div>
                  ));
                };
                return (
                  <>
                    {renderSection(seatLayout.left_columns)}
                    <SeatDivider />
                    <div style={{ paddingLeft: "calc(9 * (var(--seat-w) + 0.5rem) + 1.25rem)" }}>
                      {renderSection(seatLayout.right_columns)}
                    </div>
                  </>
                );
              })()
            ) : (
              <EmptyState>좌석 정보를 불러오는 중...</EmptyState>
            )}
          </SeatBox>
        )}
      </StayApplyContainer>
      <ControllerContainer>
        <Panel>
          <UISectionHeader size="Small" leftIcon="calendar_month" title="잔류 일정" />
          <UISelectField
            aria-label="잔류 일정"
            value={currentStayIndex}
            disabled={stayList === null}
            onChange={(e) => {
              close();
              setCurrentStayIndex(parseInt(e.target.value, 10));
            }}
            options={
              stayList?.map((apply, index) => ({
                value: index,
                label: `${apply.name} (${apply.stay_from} ~ ${apply.stay_to})`,
              })) ?? [{ value: 0, label: "불러오는 중..." }]
            }
          />
        </Panel>
        <Panel>
          <UISectionHeader size="Small" leftIcon="download" title="파일 내보내기" />
          <UIButton
            fullWidth
            tone="Grayscale"
            variant="Secondary"
            leadingIcon="download"
            onClick={downloadImage}
          >
            좌석 배치도 이미지로 내보내기
          </UIButton>
        </Panel>
      </ControllerContainer>
    </Wrapper>
  );
}

export default ViewStaySeatPage;
