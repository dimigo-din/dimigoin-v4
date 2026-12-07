import { useEffect, useState } from "react";
import styled from "styled-components";
import { type PersonalInformation } from "../../api/auth.ts";
import {
  type CreateLaundryApplyPayload,
  createLaundryApply,
  deleteLaundryApply,
  getLaundryApplyList,
  getLaundryMachineList,
  getLaundryTimeline,
  getLaundryTimelineList,
  type LaundryApply,
  type LaundryMachine,
  type LaundryTimeline,
} from "../../api/laundry.ts";
import { type User } from "../../api/user.ts";
import Loading from "../../components/Loading.tsx";
import SearchStudent from "../../components/SearchStudent.tsx";
import {
  UIButton,
  UIDivider,
  UISectionHeader,
  UISegmentedControl,
  UISelectField,
  UIValueList,
} from "../../components/ui";
import { EmptyState, Panel } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { mobile } from "../../styles/media.ts";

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

  /* 좁은 화면: 한 줄로 쌓고 페이지 전체가 스크롤 */
  @media (max-width: 900px) {
    height: auto;
    min-height: 100%;
    flex-direction: column;
    padding: ${({ theme }) => theme.Component.Spacing[300]};
  }
`;

const ControllerBox = styled.div`
  flex: 1;
  min-width: 0;
  height: 100%;
  overflow-y: auto;

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[400]};

  @media (max-width: 900px) {
    flex: 0 0 auto;
    height: auto;
    overflow: visible;
  }
`;

const BodyBox = styled.div`
  height: 100%;
  width: 62%;
  min-width: 0;

  display: flex;
  align-items: stretch;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) => theme.Component.Spacing[300]};

  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};

  @media (max-width: 900px) {
    flex: 0 0 auto;
    width: 100%;
    height: auto;
  }

  /* 휴대폰: 세탁기 목록과 시간표를 위아래로 */
  ${mobile} {
    flex-direction: column;

    > hr {
      width: 100%;
      height: 1px;
    }
  }
`;

const LaundryListContainer = styled.div`
  flex: 1;
  min-width: 0;
  height: 100%;

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  overflow-y: auto;

  @media (max-width: 900px) {
    height: auto;
    max-height: 60dvh;
  }

  ${mobile} {
    flex: 0 0 auto;
    max-height: 45dvh;
  }
`;

function LaundryApplyPage() {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const [machines, setMachines] = useState<LaundryMachine[]>([]);
  const [applies, setApplies] = useState<LaundryApply[]>([]);
  const [currentTimeline, setCurrentTimeline] = useState<LaundryTimeline | null>(null);

  const [filterGrade, setFilterGrade] = useState<1 | 2 | 3 | null>(null);
  const [filterGender, setFilterGender] = useState<"male" | "female" | null>(null);

  const gradeSegmentValue = filterGrade ? String(filterGrade) : "all";
  const genderSegmentValue = filterGender || "all";

  const [selectedMachine, setSelectedMachine] = useState<number | null>(null);

  const [nameResults, setNameResults] = useState<(User & PersonalInformation)[]>([]);
  const [nameLoading, setNameLoading] = useState<boolean>(false);
  const [nameSearch, setNameSearch] = useState<string>("");
  const [newUser, setNewUser] = useState<User | null>(null);
  const [applyMachineId, setApplyMachineId] = useState<string | null>(null);
  const [applyTimeId, setApplyTimeId] = useState<string | null>(null);

  const [cancleMachineId, setCancleMachineId] = useState<string | null>(null);
  const [cancleTimeId, setCancleTimeId] = useState<string | null>(null);

  const updateScreen = () => {
    setIsLoading(true);

    getLaundryMachineList()
      .then((res) => {
        setMachines(
          res.sort((a, b) => {
            if (a.gender !== b.gender) {
              return a.gender === "male" ? -1 : 1;
            }

            if (a.type !== b.type) {
              return a.type === "washer" ? -1 : 1;
            }

            const aGrade =
              currentTimeline?.times.find((t) =>
                t.assigns.find((assign) => assign.laundry_machine.id === a.id),
              )?.grade || 0;
            const bGrade =
              currentTimeline?.times.find((t) =>
                t.assigns.find((assign) => assign.laundry_machine.id === b.id),
              )?.grade || 0;
            if (aGrade !== bGrade) {
              return parseInt(aGrade.toString()) - parseInt(bGrade.toString());
            }

            return a.name.localeCompare(b.name);
          }),
        );

        if (res.length > 0) setSelectedMachine(0);
      })
      .catch((err) => {
        console.error(err);
        showToast("세탁기 목록을 불러오는데 실패했습니다.", "warning");
      });

    getLaundryTimelineList()
      .then((res) => {
        const currentTimelineId = res.find((timeline) => timeline.enabled);
        if (currentTimelineId) {
          getLaundryTimeline(currentTimelineId.id)
            .then((timeline) => {
              setCurrentTimeline(timeline);
            })
            .catch((err) => {
              console.error(err);
              showToast("세탁 타임라인을 불러오는데 실패했습니다.", "warning");
            });
        }
      })
      .catch((err) => {
        console.error(err);
        showToast("세탁 타임라인을 불러오는데 실패했습니다.", "warning");
      });

    getLaundryApplyList()
      .then((res) => {
        setApplies(res);

        console.log(res);
      })
      .catch((err) => {
        console.error(err);
        showToast("세탁 신청 목록을 불러오는데 실패했습니다.", "warning");
      })
      .finally(() => {
        setIsLoading(false);

        console.log(applies);
      });
  };

  useEffect(() => {
    updateScreen();
  }, []);

  const applyLaundry = () => {
    if (newUser === null || applyMachineId === null || applyTimeId === null) {
      showToast("학생, 세탁기, 시간을 모두 선택해주세요.", "warning");
      return;
    }

    const dto: CreateLaundryApplyPayload = {
      user: newUser.id,
      machine: applyMachineId,
      laundryTime: applyTimeId,
    };

    createLaundryApply(dto)
      .then(() => {
        showToast("세탁 신청이 완료되었습니다.", "info");
        setNewUser(null);
        setNameSearch("");
        setApplyMachineId(null);
        setApplyTimeId(null);
        updateScreen();
      })
      .catch((e: any) => {
        showToast(
          e.response.data.error.message || e.response.data.error || "세탁 신청에 실패했습니다.",
          "danger",
        );
      });
  };

  const deleteLaundry = () => {
    if (cancleMachineId === null || cancleTimeId === null) {
      showToast("세탁기, 시간을 모두 선택해주세요.", "warning");
      return;
    }

    const apply = applies.find(
      (a) => a.laundry_machine.id === cancleMachineId && a.laundry_time.id === cancleTimeId,
    );
    if (!apply) {
      showToast("해당 세탁 신청을 찾을 수 없습니다.", "warning");
      return;
    }

    deleteLaundryApply(apply.id)
      .then(() => {
        showToast("세탁 신청이 취소되었습니다.", "info");
        updateScreen();
      })
      .catch((e: any) => {
        showToast(
          e.response.data.error.message ||
            e.response.data.error ||
            "세탁 신청 취소에 실패했습니다.",
          "danger",
        );
      });
  };

  return (
    <Wrapper>
      <BodyBox>
        <LaundryListContainer>
          <UISectionHeader size="Small" leftIcon="laundry" title="세탁/건조기" />
          {isLoading ? (
            <Loading />
          ) : (
            machines
              .filter((m) => {
                const timelineGrade = currentTimeline?.times.find((t) =>
                  t.assigns.find((a) => a.laundry_machine.id === m.id),
                )?.grade;
                const gradeFilter = filterGrade === null || timelineGrade?.includes(filterGrade);
                const genderFilter = filterGender === null || m.gender === filterGender;
                return gradeFilter && genderFilter;
              })
              .map((m) => {
                const timelineGrade = currentTimeline?.times.find((t) =>
                  t.assigns.find((a) => a.laundry_machine.id === m.id),
                )?.grade;

                return (
                  <UIValueList
                    key={m.id}
                    tone={selectedMachine === machines.indexOf(m) ? "Active" : "Outlined"}
                    subTitle={m.type === "washer" ? "세탁기" : "건조기"}
                    title={m.name}
                    content={`${timelineGrade}학년 ${m.gender === "male" ? "남자" : "여자"}`}
                    onClick={() => setSelectedMachine(machines.indexOf(m))}
                  />
                );
              })
          )}
        </LaundryListContainer>
        <UIDivider vertical />
        <LaundryListContainer>
          <UISectionHeader
            size="Small"
            leftIcon="schedule"
            title="시간표"
            value={
              selectedMachine !== null && machines[selectedMachine]
                ? machines[selectedMachine].name
                : undefined
            }
          />
          {selectedMachine === null && !isLoading ? (
            <EmptyState>세탁/건조기를 선택해주세요.</EmptyState>
          ) : null}
          {isLoading ? (
            <Loading />
          ) : (
            selectedMachine !== null &&
            machines[selectedMachine] &&
            currentTimeline?.times
              .filter((t) =>
                t.assigns.find((a) => a.laundry_machine.id === machines[selectedMachine].id),
              )
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((time) => {
                const user = applies.find(
                  (a) =>
                    a.laundry_machine.id === machines[selectedMachine].id &&
                    a.laundry_time.id === time.id,
                )?.user;
                return (
                  <UIValueList
                    key={time.id}
                    tone={user ? "Outlined" : "Disabled"}
                    title={time.time}
                    content={
                      user
                        ? `${user.grade}${user.class}${("0" + user.number).slice(-2)} ${user.name}`
                        : "비어 있음"
                    }
                  />
                );
              })
          )}
        </LaundryListContainer>
      </BodyBox>
      <ControllerBox>
        <Panel>
          <UISectionHeader size="Small" leftIcon="filter" title="분류" />
          <UISegmentedControl
            items={[
              { label: "1학년", value: "1" },
              { label: "2학년", value: "2" },
              { label: "3학년", value: "3" },
              { label: "모두", value: "all" },
            ]}
            value={gradeSegmentValue}
            onChange={(value) => {
              setFilterGrade(value === "all" ? null : (parseInt(value) as 1 | 2 | 3));
              setSelectedMachine(null);
            }}
          />
          <UISegmentedControl
            items={[
              { label: "남자", value: "male" },
              { label: "여자", value: "female" },
              { label: "모두", value: "all" },
            ]}
            value={genderSegmentValue}
            onChange={(value) => {
              setFilterGender(value === "all" ? null : (value as "male" | "female"));
              setSelectedMachine(null);
            }}
          />
        </Panel>
        <Panel>
          <UISectionHeader size="Small" leftIcon="add" title="세탁/건조 신청" />
          <SearchStudent
            setNewUser={setNewUser}
            nameResults={nameResults}
            setNameResults={setNameResults}
            nameLoading={nameLoading}
            setNameLoading={setNameLoading}
            nameSearch={nameSearch}
            setNameSearch={setNameSearch}
          />
          <UISelectField
            value={applyMachineId || ""}
            onChange={(e) => {
              if (e.target.value === "") {
                setApplyMachineId(null);
                setApplyTimeId(null);
                return;
              }

              setApplyMachineId(e.target.value);
              setApplyTimeId(null);
            }}
            options={[
              { value: "", label: "세탁/건조기 선택" },
              ...(selectedMachine !== null
                ? machines.map((m) => {
                    const timelineGrade = currentTimeline?.times.find((t) =>
                      t.assigns.find((a) => a.laundry_machine.id === m.id),
                    )?.grade;
                    return {
                      value: m.id,
                      label: `[${m.type === "washer" ? "세탁기" : "건조기"}] ${m.name} (${timelineGrade}학년)`,
                    };
                  })
                : []),
            ]}
          />
          <UISelectField
            value={applyTimeId || ""}
            onChange={(e) => {
              if (e.target.value === "") {
                setApplyTimeId(null);
                return;
              }

              setApplyTimeId(e.target.value);
            }}
            options={[
              { value: "", label: "세탁/건조 시간 선택" },
              ...(selectedMachine !== null && applyMachineId !== null
                ? currentTimeline?.times
                    .filter((t) => t.assigns.find((a) => a.laundry_machine.id === applyMachineId))
                    .filter(
                      (time) =>
                        !applies.find(
                          (a) =>
                            a.laundry_machine.id === applyMachineId &&
                            a.laundry_time.id === time.id,
                        ),
                    )
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map((time) => ({ value: time.id, label: time.time })) || []
                : []),
            ]}
          />
          <UIButton
            fullWidth
            disabled={newUser === null || applyMachineId === null || applyTimeId === null}
            onClick={applyLaundry}
          >
            세탁/건조 신청
          </UIButton>
        </Panel>
        <Panel>
          <UISectionHeader size="Small" leftIcon="block" title="세탁/건조 신청 취소" />
          <UISelectField
            value={cancleMachineId || ""}
            onChange={(e) => {
              if (e.target.value === "") {
                setCancleMachineId(null);
                setCancleTimeId(null);
                return;
              }

              setCancleMachineId(e.target.value);
              setCancleTimeId(null);
            }}
            options={[
              { value: "", label: "세탁/건조기 선택" },
              ...(selectedMachine !== null
                ? machines.map((m) => {
                    const timelineGrade = currentTimeline?.times.find((t) =>
                      t.assigns.find((a) => a.laundry_machine.id === m.id),
                    )?.grade;
                    return {
                      value: m.id,
                      label: `[${m.type === "washer" ? "세탁기" : "건조기"}] ${m.name} (${timelineGrade}학년)`,
                    };
                  })
                : []),
            ]}
          />
          <UISelectField
            value={cancleTimeId || ""}
            onChange={(e) => {
              if (e.target.value === "") {
                setCancleTimeId(null);
                return;
              }

              setCancleTimeId(e.target.value);
            }}
            options={[
              { value: "", label: "세탁/건조 시간 선택" },
              ...(selectedMachine !== null && cancleMachineId !== null
                ? currentTimeline?.times
                    .filter((t) => t.assigns.find((a) => a.laundry_machine.id === cancleMachineId))
                    .filter((time) =>
                      applies.find(
                        (a) =>
                          a.laundry_machine.id === cancleMachineId && a.laundry_time.id === time.id,
                      ),
                    )
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map((time) => {
                      const user = applies.find(
                        (a) =>
                          a.laundry_machine.id === cancleMachineId && a.laundry_time.id === time.id,
                      )?.user;
                      return {
                        value: time.id,
                        label: `${time.time} ${user?.number ? ` (${user.grade}${user.class}${("0" + user.number).slice(-2)} ${user.name})` : user?.name || ""}`,
                      };
                    }) || []
                : []),
            ]}
          />
          <UIButton
            fullWidth
            tone="Negative"
            variant="Secondary"
            disabled={cancleMachineId === null || cancleTimeId === null}
            onClick={deleteLaundry}
          >
            세탁/건조 신청 취소
          </UIButton>
        </Panel>
      </ControllerBox>
    </Wrapper>
  );
}

export default LaundryApplyPage;
