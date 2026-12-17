import { useEffect, useState } from "react";
import styled from "styled-components";
import {
  getLaundryMachineList,
  getLaundryTimeline,
  getLaundryTimelineList,
  type LaundryMachine,
  type LaundryTimeline,
  type LaundryTimelineListItem,
  type LaundryTimelinePayload,
  updateLaundryTimeline,
} from "../../api/laundry.ts";
import CheckBox from "../../components/CheckBox.tsx";
import Loading from "../../components/Loading.tsx";
import {
  UIButton,
  UIIcon,
  UISectionHeader,
  UISegmentedControl,
  UISelect,
  UITimeInput,
  UIValueList,
} from "../../components/ui";
import { Panel } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { mobile } from "../../styles/media.ts";
import { typo } from "../../styles/mixins.ts";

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

const ControllerBox = styled.div`
  flex: 1;
  min-width: 22.5rem;
  height: 100%;

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[400]};

  @media (max-width: 900px) {
    min-width: 0;
    height: auto;
  }
`;

const TimelineDetail = styled.div`
  height: 100%;
  width: 62%;
  min-width: 0;

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) => theme.Component.Spacing[400]};

  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  overflow-y: auto;
  overflow-x: hidden;

  @media (max-width: 900px) {
    width: 100%;
    height: auto;
    min-height: 22.5rem;
    padding: ${({ theme }) => theme.Component.Spacing[300]};
    overflow: visible;
  }
`;

const TimeBlock = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding: ${({ theme }) => theme.Component.Spacing[300]};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.Colors.Line.Outline};
`;

const Time = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
`;

const TimeInput = styled(UITimeInput)`
  width: 9.375rem;

  ${mobile} {
    width: 100%;
  }
`;

const GradeCheckGroup = styled.div`
  display: flex;
  flex-wrap: nowrap;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  align-items: center;
  flex: 1;
  min-width: 0;
`;

const MachineList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[100]};
  margin-left: ${({ theme }) => theme.Component.Spacing[300]};
  padding-left: ${({ theme }) => theme.Component.Spacing[300]};
  border-left: 0.125rem solid ${({ theme }) => theme.Colors.Line.Divider};

  ${mobile} {
    margin-left: ${({ theme }) => theme.Component.Spacing[100]};
  }
`;

const MachineRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  min-height: 2.5rem;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Callout", "regular")}

  > span {
    flex: 1 1 auto;
    min-width: 0;
  }
`;

const AddMachineSelect = styled(UISelect)`
  max-width: 22.5rem;

  ${mobile} {
    max-width: none;
  }
`;

const Notice = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding: ${({ theme }) => `${theme.Component.Spacing[300]} ${theme.Component.Spacing[400]}`};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Core.Status.Translucent.Negative};
  color: ${({ theme }) => theme.Colors.Core.Status.Negative};
  ${typo("Callout", "strong")}
`;

const machineLabel = (machine: LaundryMachine) =>
  `(${machine.gender === "male" ? "남" : "여"}) ${machine.name} ${machine.type === "washer" ? "세탁기" : "건조기"}`;

function LaundryTimelinePage() {
  const { showToast } = useToast();

  const [timelineList, setTimelineList] = useState<LaundryTimelineListItem[] | null>(null);
  const [currentTimeline, setCurrentTimeline] = useState<LaundryTimeline | null>(null);
  const [machineList, setMachineList] = useState<LaundryMachine[] | null>(null);

  const [filterGrade, setFilterGrade] = useState<1 | 2 | 3 | null>(null);
  const gradeSegmentValue = filterGrade ? String(filterGrade) : "all";

  const updateScreen = () => {
    getLaundryMachineList()
      .then((data) => {
        setMachineList(data);
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
    getLaundryTimelineList()
      .then((data) => {
        setTimelineList(data);

        if (!currentTimeline && data.length > 0)
          getTimeline(data.filter((tli) => tli.enabled)[0]?.id || data[0].id);
        else if (currentTimeline) getTimeline(currentTimeline.id);
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const getTimeline = (id: string) => {
    getLaundryTimeline(id)
      .then((data) => {
        setCurrentTimeline(data);
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const updateGradeForTime = (id: string, grade: (1 | 2 | 3)[]) => {
    if (!currentTimeline) return;

    if (!confirm("정말로 변경하시겠습니까? 변경 시 신청된 세탁이 모두 초기화됩니다.")) return;

    const payload: LaundryTimelinePayload & { id: string } = {
      id: currentTimeline.id,
      name: currentTimeline.name,
      scheduler: currentTimeline.scheduler,
      times: currentTimeline.times.map((time) => {
        return {
          time: time.time,
          grade: time.id === id ? grade : time.grade,
          assigns: time.assigns.map((assign) => assign.laundry_machine.id),
        };
      }),
    };

    updateLaundryTimeline(payload)
      .then(() => {
        showToast("성공했습니다", "info");
        updateScreen();
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const updateTimeForTime = (id: string, changed_time: string) => {
    if (!currentTimeline) return;

    if (!confirm("정말로 변경하시겠습니까? 변경 시 신청된 세탁이 모두 초기화됩니다.")) return;

    const payload: LaundryTimelinePayload & { id: string } = {
      id: currentTimeline.id,
      name: currentTimeline.name,
      scheduler: currentTimeline.scheduler,
      times: currentTimeline.times.map((time) => {
        return {
          time: time.id === id ? changed_time : time.time,
          grade: time.grade,
          assigns: time.assigns.map((assign) => assign.laundry_machine.id),
        };
      }),
    };

    updateLaundryTimeline(payload)
      .then(() => {
        showToast("성공했습니다", "info");
        updateScreen();
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const deleteTime = (id: string) => {
    if (!currentTimeline) return;

    if (!confirm("정말로 삭제하시겠습니까? 삭제 시 신청된 세탁이 모두 초기화됩니다.")) return;

    const payload: LaundryTimelinePayload & { id: string } = {
      id: currentTimeline.id,
      name: currentTimeline.name,
      scheduler: currentTimeline.scheduler,
      times: currentTimeline.times
        .filter((time) => time.id !== id)
        .map((time) => {
          return {
            time: time.time,
            grade: time.grade,
            assigns: time.assigns.map((assign) => assign.laundry_machine.id),
          };
        }),
    };

    updateLaundryTimeline(payload)
      .then(() => {
        showToast("성공했습니다", "info");
        updateScreen();
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const addTime = () => {
    if (!currentTimeline) return;

    if (!confirm("정말로 추가하시겠습니까? 추가 시 신청된 세탁이 모두 초기화됩니다.")) return;

    let new_grade = null;
    let new_time = null;

    if (filterGrade === null) {
      while (!new_grade) {
        const tmp = prompt("대상 학년을 입력해주세요.");
        if (tmp === null) return;
        if (!(tmp === "1" || tmp === "2" || tmp === "3")) continue;
        new_grade = parseInt(tmp) as 1 | 2 | 3;
      }
    } else {
      new_grade = filterGrade;
    }

    while (!new_time) {
      const tmp = prompt("대상 시간을 입력해주세요. (24시 기준입니다. 예: 14:00)");
      if (tmp === null) return;

      const timeRegexp = /^((1[0-9])|(2[0-3])|(0[0-9])):([0-5][0-9])$/g;
      if (tmp.match(timeRegexp)) {
        new_time = tmp;
      }
    }

    const payload: LaundryTimelinePayload & { id: string } = {
      id: currentTimeline.id,
      name: currentTimeline.name,
      scheduler: currentTimeline.scheduler,
      times: currentTimeline.times
        .map((time) => {
          return {
            time: time.time,
            grade: time.grade,
            assigns: time.assigns.map((assign) => assign.laundry_machine.id),
          };
        })
        .concat({ time: new_time, grade: [new_grade], assigns: [] }),
    };

    updateLaundryTimeline(payload)
      .then(() => {
        showToast("성공했습니다", "info");
        updateScreen();
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const assignMachine = (timeid: string, machineid: string) => {
    if (!currentTimeline || machineid === "add") return;

    if (!confirm("정말로 변경하시겠습니까? 변경 시 신청된 세탁이 모두 초기화됩니다.")) return;

    const payload: LaundryTimelinePayload & { id: string } = {
      id: currentTimeline.id,
      name: currentTimeline.name,
      scheduler: currentTimeline.scheduler,
      times: currentTimeline.times.map((time) => {
        if (time.id === timeid)
          return {
            time: time.time,
            grade: time.grade,
            assigns: time.assigns.map((assign) => assign.laundry_machine.id).concat(machineid),
          };
        return {
          time: time.time,
          grade: time.grade,
          assigns: time.assigns.map((assign) => assign.laundry_machine.id),
        };
      }),
    };

    updateLaundryTimeline(payload)
      .then(() => {
        showToast("성공했습니다", "info");
        updateScreen();
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const unassignMachine = (timeid: string, machineid: string) => {
    if (!currentTimeline) return;

    if (!confirm("정말로 변경하시겠습니까? 변경 시 신청된 세탁이 모두 초기화됩니다.")) return;

    const payload: LaundryTimelinePayload & { id: string } = {
      id: currentTimeline.id,
      name: currentTimeline.name,
      scheduler: currentTimeline.scheduler,
      times: currentTimeline.times.map((time) => {
        return {
          time: time.time,
          grade: time.grade,
          assigns: time.assigns
            .filter(
              (assign) =>
                time.id !== timeid ||
                (time.id === timeid && assign.laundry_machine.id !== machineid),
            )
            .map((assign) => assign.laundry_machine.id),
        };
      }),
    };

    updateLaundryTimeline(payload)
      .then(() => {
        showToast("성공했습니다", "info");
        updateScreen();
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  useEffect(() => {
    updateScreen();
  }, []);

  return (
    <Wrapper>
      <TimelineDetail>
        {currentTimeline &&
          currentTimeline.times
            .sort((a, b) => {
              if (a.grade !== b.grade) return a.grade[0] - b.grade[0];
              return a.time.localeCompare(b.time);
            })
            .filter((time) => filterGrade === null || time.grade.indexOf(filterGrade) !== -1)
            .map((time) => {
              return (
                <TimeBlock key={time.id}>
                  <Time>
                    <TimeInput
                      aria-label="세탁 시간"
                      value={time.time}
                      onChange={(v) => updateTimeForTime(time.id, v)}
                    />
                    <GradeCheckGroup>
                      <CheckBox
                        text="1학년"
                        canceled={time.grade.includes(1)}
                        onClick={() => {
                          let new_grade: (1 | 2 | 3)[] = [];
                          if (time.grade.includes(1)) {
                            new_grade = time.grade.filter((g) => g !== 1);
                          } else {
                            new_grade = time.grade.concat(1);
                          }

                          updateGradeForTime(time.id, new_grade.sort());
                        }}
                      />
                      <CheckBox
                        text="2학년"
                        canceled={time.grade.includes(2)}
                        onClick={() => {
                          let new_grade: (1 | 2 | 3)[] = [];
                          if (time.grade.includes(2)) {
                            new_grade = time.grade.filter((g) => g !== 2);
                          } else {
                            new_grade = time.grade.concat(2);
                          }

                          updateGradeForTime(time.id, new_grade.sort());
                        }}
                      />
                      <CheckBox
                        text="3학년"
                        canceled={time.grade.includes(3)}
                        onClick={() => {
                          let new_grade: (1 | 2 | 3)[] = [];
                          if (time.grade.includes(3)) {
                            new_grade = time.grade.filter((g) => g !== 3);
                          } else {
                            new_grade = time.grade.concat(3);
                          }

                          updateGradeForTime(time.id, new_grade.sort());
                        }}
                      />
                    </GradeCheckGroup>
                    <UIButton
                      size="Small"
                      tone="Negative"
                      variant="Secondary"
                      leadingIcon="delete"
                      onClick={() => deleteTime(time.id)}
                    >
                      시간 삭제
                    </UIButton>
                  </Time>
                  <MachineList>
                    {time.assigns.map((assign) => {
                      const machine =
                        machineList?.find((m) => m.id === assign.laundry_machine.id) ??
                        assign.laundry_machine;
                      return (
                        <MachineRow key={`${time.id}_${assign.laundry_machine.id}`}>
                          <UIIcon name="laundry" size={20} />
                          <span>{machineLabel(machine)}</span>
                          <UIButton
                            size="Small"
                            tone="Grayscale"
                            variant="Secondary"
                            onClick={() => unassignMachine(time.id, assign.laundry_machine.id)}
                          >
                            배정 해제
                          </UIButton>
                        </MachineRow>
                      );
                    })}
                    <AddMachineSelect
                      aria-label="세탁기 배정 추가"
                      leadingIcon="add"
                      value="add"
                      onChange={(e) => assignMachine(time.id, e.target.value)}
                    >
                      <option value="add">세탁/건조기 배정 추가하기</option>
                      {machineList?.map((machine) => (
                        <option key={machine.id} value={machine.id}>
                          {machineLabel(machine)}
                        </option>
                      ))}
                    </AddMachineSelect>
                  </MachineList>
                </TimeBlock>
              );
            })}
      </TimelineDetail>
      <ControllerBox>
        <Notice role="alert">
          <UIIcon name="report" />
          세탁 일정이 변경되면 신청된 세탁이 모두 초기화됩니다!
        </Notice>
        <Panel style={{ flex: 1, overflowY: "auto" }}>
          <UISectionHeader size="Small" leftIcon="calendar_month" title="세탁 일정 목록" />
          {timelineList !== null ? (
            timelineList.map((tli) => (
              <UIValueList
                key={tli.id}
                tone={currentTimeline?.id === tli.id ? "Active" : "Outlined"}
                title={tli.name}
                content={tli.enabled ? "● 활성" : "비활성"}
                onClick={() => getTimeline(tli.id)}
              />
            ))
          ) : (
            <Loading />
          )}
        </Panel>
        {currentTimeline && (
          <Panel>
            <UISectionHeader size="Small" leftIcon="filter" title="분류" />
            <UISegmentedControl
              items={[
                { label: "1학년", value: "1" },
                { label: "2학년", value: "2" },
                { label: "3학년", value: "3" },
                { label: "전체", value: "all" },
              ]}
              value={gradeSegmentValue}
              onChange={(value) =>
                setFilterGrade(value === "all" ? null : (parseInt(value, 10) as 1 | 2 | 3))
              }
            />
            <UIButton fullWidth leadingIcon="add" onClick={() => addTime()}>
              세탁시간 추가하기
            </UIButton>
          </Panel>
        )}
      </ControllerBox>
    </Wrapper>
  );
}

export default LaundryTimelinePage;
