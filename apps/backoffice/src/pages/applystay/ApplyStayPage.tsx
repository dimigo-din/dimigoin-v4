import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import styled from "styled-components";
import { type PersonalInformation } from "../../api/auth.ts";
import {
  changeStaySeat,
  createStayApply,
  deleteStayApply,
  getSeatLayout,
  getStay,
  getStayApply,
  getStayList,
  type Outing,
  type SeatLayout,
  type Stay,
  type StayApply,
  type StayListItem,
  updateStayApply,
} from "../../api/stay.ts";
import { type User } from "../../api/user.ts";
import CheckBox from "../../components/CheckBox.tsx";
import Loading from "../../components/Loading.tsx";
import SearchStudent from "../../components/SearchStudent.tsx";
import SelectionDialog from "../../components/SelectionDialog.tsx";
import {
  UIButton,
  UIButtonGroup,
  UIChipGroup,
  UIField,
  UIHeader,
  UIIcon,
  UIInput,
  UISectionHeader,
  UISegmentedControl,
  UISelectField,
  UITextButton,
  UIValueList,
} from "../../components/ui";
import { EmptyState, Panel } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { typo } from "../../styles/mixins.ts";
import { makeid } from "../../utils/makeid.ts";
import { sha256 } from "../../utils/sha256.ts";
import { ExportStayAppliesToExcel } from "../../utils/stay2excel.ts";
import { stay2excel } from "../../utils/stay2format.ts";
import { stay2pdf } from "../../utils/stay2pdf.ts";
import { isInRange } from "../../utils/staySeatUtil.ts";

const Wrapper = styled.div`
  height: 100%;
  width: 100%;

  display: flex;
  align-items: stretch;
  gap: ${({ theme }) => theme.Component.Spacing[550]};
  padding: ${({ theme }) => theme.Component.Spacing[550]};
  overflow-y: auto;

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
  width: 62%;
  min-width: 0;

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding: ${({ theme }) => theme.Component.Spacing[300]};

  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  overflow-y: auto;

  @media (max-width: 900px) {
    width: 100%;
    height: auto;
    min-height: 340px;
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
    height: auto;
    overflow: visible;
  }
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  flex-wrap: wrap;

  > * {
    min-width: 0;
  }
`;

const Grow = styled.div`
  flex: 1 1 0;
  min-width: 0;
`;

// ─── Dialog ───────────────────────────────────────────────────────────────────

const StayApplyDetail = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[400]};
  height: 100%;
  min-height: 0;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
`;

const StayApplyHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
`;

const SeatBox = styled.div`
  flex: 0 0 auto;
  height: 35dvh;
  width: 100%;
  padding: ${({ theme }) => theme.Component.Spacing[200]};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  overflow: auto;
`;

const SeatRow = styled.div<{ $seat: string | null }>`
  width: fit-content;
  white-space: nowrap;

  > span {
    display: inline-block;
    width: 4.5dvw;
    padding: ${({ theme }) => theme.Component.Spacing[300]} 0;
    margin: ${({ theme }) => theme.Component.Spacing[100]};
    border-radius: ${({ theme }) => theme.Component.Radius[300]};
    background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.Colors.Line.Outline};
    color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
    text-align: center;
    cursor: pointer;
    ${typo("Footnote", "regular")}
  }

  > span.inactive {
    background-color: ${({ theme }) => theme.Colors.Components.Translucent.Tertiary};
    box-shadow: none;
    color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  }

  > span.taken-1 {
    background-color: ${({ theme }) => theme.Colors.Solid.Translucent.Blue};
    color: ${({ theme }) => theme.Colors.Solid.Blue};
    box-shadow: none;
  }

  > span.taken-2 {
    background-color: ${({ theme }) => theme.Colors.Solid.Translucent.Purple};
    color: ${({ theme }) => theme.Colors.Solid.Purple};
    box-shadow: none;
  }

  > span.taken-3 {
    background-color: ${({ theme }) => theme.Colors.Solid.Translucent.Pink};
    color: ${({ theme }) => theme.Colors.Solid.Pink};
    box-shadow: none;
  }

  > span:hover {
    box-shadow: inset 0 0 0 2px ${({ theme }) => theme.Colors.Core.Brand.Secondary};
  }

  > span:active {
    background-color: ${({ theme }) => theme.Colors.Core.Brand.Secondary};
  }

  > span#${({ $seat }) => $seat} {
    color: ${({ theme }) => theme.Colors.Solid.White};
    background-color: ${({ theme }) => theme.Colors.Core.Brand.Primary};
    box-shadow: none;
    font-weight: ${({ theme }) => theme.Font.Footnote.weight.strong};
  }
`;

const SeatDivider = styled.div`
  height: 1px;
  margin: ${({ theme }) => `${theme.Component.Spacing[200]} 0 ${theme.Component.Spacing[400]}`};
  background-color: ${({ theme }) => theme.Colors.Line.Divider};
`;

const OutingBox = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  overflow-y: auto;
`;

const OutingCard = styled.div`
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) => theme.Component.Spacing[400]};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};

  input[type="datetime-local"]::-webkit-calendar-picker-indicator,
  input[type="date"]::-webkit-calendar-picker-indicator {
    filter: ${({ theme }) => (theme.mode === "dark" ? "invert(1)" : "none")};
  }
`;

const OutingModeRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
`;

const RangeRow = styled.div`
  display: flex;
  align-items: flex-end;
  gap: ${({ theme }) => theme.Component.Spacing[200]};

  > div:not([aria-hidden]) {
    flex: 1 1 0;
    min-width: 0;
  }

  @media (max-width: 900px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const RangeArrow = styled.div`
  display: inline-flex;
  align-items: center;
  height: 48px;
  color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};

  @media (max-width: 900px) {
    display: none;
  }
`;

const RangeLabel = styled.span`
  flex-shrink: 0;
  color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
  ${typo("Callout", "regular")}
`;

function ApplyStayPage() {
  const KST_TZ = "Asia/Seoul";
  // Convert an ISO UTC string (e.g., "2025-09-07T12:00:00Z") to a local input value for <input type="datetime-local">
  const toLocalInput = (isoUtc?: string | null) => {
    if (!isoUtc) return "";
    return format(new TZDate(isoUtc, KST_TZ), "yyyy-MM-dd'T'HH:mm");
  };
  // Convert a local datetime-local string (no timezone) entered in KST to an ISO UTC string
  const fromLocalInput = (local?: string | null) => {
    if (!local) return "";
    return new Date(new TZDate(local, KST_TZ)).toISOString(); // ISO 8601 UTC
  };

  const { showToast } = useToast();

  const seatRef = useRef<HTMLSpanElement | null>(null);
  const seatBoxRef = useRef<HTMLDivElement | null>(null);
  /** 하루종일 ↔ 시간 지정 전환 시 이전 시간 값을 복원하기 위한 메모 (외출 id별) */
  const outingRangeMemo = useRef<Record<string, { from: string | null; to: string | null }>>({});

  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [filterText, setFilterText] = useState<string>("");
  const [filterState, setFilterState] = useState<boolean | null | undefined>(undefined);
  const [filterGrade, setFilterGrade] = useState<boolean | null | undefined>(undefined);
  const [filterGender, setFilterGender] = useState<boolean | null | undefined>(undefined);
  const [nameResults, setNameResults] = useState<(User & PersonalInformation)[]>([]);
  const [nameLoading, setNameLoading] = useState<boolean>(false);
  const [nameSearch, setNameSearch] = useState<string>("");

  const [stayList, setStayList] = useState<StayListItem[] | null>(null);
  const [currentStayIndex, setCurrentStayIndex] = useState<number>(0);
  const [currentStay, setCurrentStay] = useState<Stay | null>(null);
  const [stayApplies, setStayApplies] = useState<StayApply[] | null>(null);

  const [selectedApply, setSelectedApply] = useState<StayApply | null>(null);
  const [selectedApplyChecksum, setSelectedApplyChecksum] = useState<string | null>(null);
  const [selectedApplySeat, setSelectedApplySeat] = useState<boolean | null>(null);

  const [currentSelectedFileOutput, setCurrentSelectedFileOutput] = useState<string>("");

  const [currentSeatChangeGrade, setCurrentSeatChangeGrade] = useState<number | undefined>(0);
  const [currentSeatChangeLocation, setCurrentSeatChangeLocation] = useState<string>("");
  const [seatLayout, setSeatLayout] = useState<SeatLayout | null>(null);

  const gradeSegmentValue =
    filterGrade === true ? "1" : filterGrade === null ? "2" : filterGrade === false ? "3" : "all";

  const genderSegmentValue =
    filterGender === true ? "male" : filterGender === false ? "female" : "all";

  const stateSegmentValue =
    filterState === true
      ? "approved"
      : filterState === null
        ? "review"
        : filterState === false
          ? "rejected"
          : "all";

  const [newUser, setNewUser] = useState<User | null>(null);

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

  const close = (callback?: () => void, bypass?: boolean) => {
    const closeAction = () => {
      setIsClosing(true);
      setTimeout(() => {
        flushSync(() => {
          setIsClosing(false);
          setSelectedApply(null);
          setSelectedApplyChecksum(null);
          setStayApplies((p) => p!.filter((a) => a.id !== "new"));
        });

        if (callback) {
          // 상태 변경이 완전히 반영될 때까지 충분히 기다린 후 콜백 실행
          setTimeout(() => callback(), 100);
        }
      }, 300);
    };

    if (!selectedApply) return;

    if (bypass) {
      closeAction();
      return;
    }

    const merged =
      selectedApply.stay_seat +
      selectedApply.outing
        .map((a) =>
          Object.keys(a)
            .map((k) => String(a[k as keyof typeof a]))
            .join(""),
        )
        .join("");
    sha256(merged).then((data) => {
      if (
        data !== selectedApplyChecksum &&
        !confirm("수정사항이 존재합니다. 정말로 닫으시겠습니까?")
      )
        return;
      else {
        closeAction();
      }
    });
  };

  const isSeatInLayout = (seat: string): boolean => {
    if (!seatLayout) return false;
    const letter = seat.charAt(0);
    const num = parseInt(seat.slice(1));
    return [...seatLayout.left_columns, ...seatLayout.right_columns].some(
      (col) => col.name === letter && num >= 1 && num <= col.max_row,
    );
  };

  const openEditor = (apply: StayApply) => {
    // 현재 선택된 에디터가 없으면 바로 열기
    if (selectedApply === null) {
      // 깊은 복사로 완전히 독립적인 객체 생성
      const applyCopy = JSON.parse(JSON.stringify(apply));

      const merged =
        applyCopy.stay_seat +
        applyCopy.outing
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          // @ts-expect-error
          .map((a) =>
            Object.keys(a)
              .map((k) => String(a[k]))
              .join(""),
          )
          .join("");

      sha256(merged).then((data) => {
        setSelectedApplyChecksum(data);
        setSelectedApply(applyCopy);
        setSelectedApplySeat(applyCopy.id === "new" ? true : isSeatInLayout(applyCopy.stay_seat));
      });
      return;
    }

    // 같은 탭을 다시 클릭한 경우
    if (selectedApply.id === apply.id) {
      close();
      return;
    }

    const merged =
      selectedApply.stay_seat +
      selectedApply.outing.map((a) => Object.values(a).map(String).join("")).join("");
    sha256(merged).then((data) => {
      if (data !== selectedApplyChecksum) {
        if (confirm("다른 열림 탭에 수정사항이 존재합니다. 정말로 닫으시겠습니까?")) {
          // 무한 반복 방지를 위해 새로운 함수로 에디터 열기
          const openNewEditor = (targetApply: StayApply) => {
            const newMerged =
              targetApply.stay_seat +
              targetApply.outing.map((a) => Object.values(a).map(String).join("")).join("");
            sha256(newMerged).then((newData) => {
              setSelectedApplyChecksum(newData);
              setSelectedApply(targetApply);
            });
          };
          close(() => openNewEditor(apply));
        }
      } else {
        close(() => openEditor(apply));
      }
    });
  };

  const edit = () => {
    if (!selectedApply) {
      showToast("선택된 신청이 없습니다.", "danger");
      return;
    }

    if (
      selectedApply.outing.some((outing) => {
        if (outing.from === null && outing.to === null) {
          const date = outing.outing_date;
          return (
            !date ||
            (currentStay !== null &&
              (date < currentStay.stay_from.slice(0, 10) ||
                date > currentStay.stay_to.slice(0, 10)))
          );
        }
        return !outing.from || !outing.to || Boolean(outing.outing_date);
      })
    ) {
      showToast("외출 시작·종료 시간을 모두 입력하거나 하루종일 날짜를 선택하세요.", "warning");
      return;
    }

    if (selectedApply.id === "new") {
      if (!currentStay) {
        showToast("현재 잔류 정보가 없습니다.", "danger");
        return;
      }
      showToast(currentStay.id, "info");

      if (selectedApply.stay_seat === "null") {
        showToast("좌석을 선택해주세요.", "danger");
        return;
      }

      createStayApply({
        stay: currentStay.id,
        user: selectedApply.user.id,
        outing: selectedApply.outing,
        stay_seat: selectedApply.stay_seat,
      })
        .then(() => {
          showToast("성공했습니다.", "info");
          setNameLoading(false);
          setNameResults([]);
          setSelectedApply(null);
          setSelectedApplyChecksum(null);
          updateScreen();
        })
        .catch((e) => {
          console.error(e);
          showToast(e.response.data.error.message || e.response.data.error, "danger");
        });
      return;
    }

    if (!selectedApply.stay_seat) {
      showToast("좌석을 선택해주세요.", "danger");
      return;
    }

    const userTarget = `${selectedApply.user.grade}_${selectedApply.user.gender}`;
    const validSeatRanges = currentStay?.stay_seat_preset.stay_seat_preset_range.filter(
      (target) => target.target === userTarget,
    );

    const isSeatInValidRange =
      validSeatRanges?.some((target) =>
        isInRange(target.range.split(":"), selectedApply.stay_seat),
      ) ?? false;

    const isSeatInAnyRange =
      currentStay?.stay_seat_preset.stay_seat_preset_range.some((target) =>
        isInRange(target.range.split(":"), selectedApply.stay_seat),
      ) ?? false;

    if (isSeatInAnyRange && !isSeatInValidRange) {
      if (!window.confirm("해당 학년의 좌석이 아닙니다. 정말로 저장하시겠습니까?")) {
        return;
      }
    }

    updateStayApply({
      ...selectedApply,
      stay: currentStay!.id,
      user: selectedApply!.user.id,
      stay_seat: selectedApply.stay_seat,
    })
      .then(() => {
        showToast("성공했습니다.", "info");
        close(undefined, true);
        updateScreen();
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const deleteApply = (id: string) => {
    if (!confirm("정말 삭제하시겠습니까?")) return;

    if (id === "new") {
      close(undefined, true);
      updateScreen();
      return;
    }

    deleteStayApply(id)
      .then(() => {
        showToast("성공했습니다.", "info");
        close(undefined, true);
        updateScreen();
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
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

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (seatBoxRef.current && seatRef.current) {
        const box = seatBoxRef.current;
        const seat = seatRef.current;

        box.scrollTo({
          top: seat.offsetTop - box.clientHeight / 2 + seat.clientHeight / 2 - box.offsetTop,
          left: seat.offsetLeft - box.clientWidth / 2 + seat.clientWidth / 2 - box.offsetLeft,
          behavior: "smooth",
        });
      }
    }, 100);

    return () => clearTimeout(timeout);
  }, [selectedApply]);

  return (
    <Wrapper>
      <StayApplyContainer>
        <UISectionHeader
          size="Small"
          leftIcon="home_work"
          title="잔류 신청자"
          value={stayApplies ? `${stayApplies.length}명` : undefined}
        />
        {stayApplies ? (
          stayApplies.length > 0 ? (
            stayApplies
              .filter(
                (a) =>
                  `${a.user.grade}${a.user.class}${("0" + a.user.number).slice(-2)} ${a.user.name}`.indexOf(
                    filterText,
                  ) !== -1 &&
                  (filterState === undefined || a.outing.some((o) => o.approved === filterState)) &&
                  (filterGrade === undefined ||
                    (filterGrade === true && a.user.grade === 1) ||
                    (filterGrade === null && a.user.grade === 2) ||
                    (filterGrade === false && a.user.grade === 3)) &&
                  (filterGender === undefined ||
                    (filterGender === true && a.user.gender === "male") ||
                    (filterGender === false && a.user.gender === "female")),
              )
              .map((apply) => (
                <UIValueList
                  key={apply.id}
                  tone={selectedApply?.id === apply.id ? "Active" : "Outlined"}
                  title={`${apply.user.grade}${apply.user.class}${("0" + apply.user.number).slice(-2)} ${apply.user.name}`}
                  content={`${apply.stay_seat} · 외출 ${apply.outing.length}건`}
                  onClick={() => openEditor(apply)}
                />
              ))
          ) : (
            <EmptyState>신청자가 없습니다.</EmptyState>
          )
        ) : (
          <Loading />
        )}
      </StayApplyContainer>
      <ControllerContainer>
        <Panel>
          <UISectionHeader size="Small" leftIcon="calendar_month" title="잔류 일정" />
          <UISelectField
            aria-label="잔류 일정"
            value={String(currentStayIndex)}
            onChange={(e) => {
              close();
              setCurrentStayIndex(parseInt(e.target.value));
            }}
            options={
              stayList !== null
                ? stayList.map((apply, index) => ({
                    value: String(index),
                    label: `${apply.name} (${apply.stay_from} ~ ${apply.stay_to})`,
                  }))
                : [{ value: "0", label: "불러오는 중..." }]
            }
          />
        </Panel>
        <Panel>
          <UISectionHeader size="Small" leftIcon="person" title="잔류 신청 추가" />
          <SearchStudent
            setNewUser={setNewUser}
            nameResults={nameResults}
            setNameResults={setNameResults}
            nameLoading={nameLoading}
            setNameLoading={setNameLoading}
            nameSearch={nameSearch}
            setNameSearch={setNameSearch}
          />
          <UIButton
            disabled={newUser === null}
            fullWidth
            leadingIcon="add"
            onClick={() => {
              const newApply = {
                id: "new",
                stay_seat: "null",
                outing: [],
                user: newUser,
              } as unknown as StayApply;
              setSelectedApply(newApply);
            }}
          >
            잔류 신청 추가하기
          </UIButton>
        </Panel>
        <Panel>
          <UISectionHeader size="Small" leftIcon="search" title="잔류자 검색" />
          <UIInput
            leadingIcon="search"
            aria-label="잔류자 검색"
            placeholder="검색할 학생명을 입력하세요."
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            onClear={() => setFilterText("")}
          />
          <UIChipGroup
            items={[
              {
                label: `1학년 (${stayApplies?.filter((apply) => apply.user.grade === 1).length || 0}건)`,
                value: "1",
              },
              {
                label: `2학년 (${stayApplies?.filter((apply) => apply.user.grade === 2).length || 0}건)`,
                value: "2",
              },
              {
                label: `3학년 (${stayApplies?.filter((apply) => apply.user.grade === 3).length || 0}건)`,
                value: "3",
              },
              { label: `모두 (${stayApplies?.length || 0}건)`, value: "all" },
            ]}
            value={gradeSegmentValue}
            onChange={(value) => {
              setFilterGrade(
                value === "1" ? true : value === "2" ? null : value === "3" ? false : undefined,
              );
            }}
          />
          <UIChipGroup
            items={[
              {
                label: `남자 (${stayApplies?.filter((apply) => apply.user.gender === "male").length || 0}건)`,
                value: "male",
              },
              {
                label: `여자 (${stayApplies?.filter((apply) => apply.user.gender === "female").length || 0}건)`,
                value: "female",
              },
              { label: `모두 (${stayApplies?.length || 0}건)`, value: "all" },
            ]}
            value={genderSegmentValue}
            onChange={(value) => {
              setFilterGender(value === "male" ? true : value === "female" ? false : undefined);
            }}
          />
        </Panel>
        <Panel>
          <UISectionHeader size="Small" leftIcon="filter" title="외출 검색" />
          <UIChipGroup
            items={[
              {
                label: `허가 (${stayApplies?.reduce((count, apply) => count + apply.outing.filter((outing) => outing.approved === true).length, 0) || 0}건)`,
                value: "approved",
              },
              {
                label: `검토 (${stayApplies?.reduce((count, apply) => count + apply.outing.filter((outing) => outing.approved === null).length, 0) || 0}건)`,
                value: "review",
              },
              {
                label: `불허 (${stayApplies?.reduce((count, apply) => count + apply.outing.filter((outing) => outing.approved === false).length, 0) || 0}건)`,
                value: "rejected",
              },
              {
                label: `모두 (${stayApplies?.reduce((count, apply) => count + apply.outing.length, 0) || 0}건)`,
                value: "all",
              },
            ]}
            value={stateSegmentValue}
            onChange={(value) => {
              setFilterState(
                value === "approved"
                  ? true
                  : value === "review"
                    ? null
                    : value === "rejected"
                      ? false
                      : undefined,
              );
            }}
          />
        </Panel>
        <Panel>
          <UISectionHeader size="Small" leftIcon="door_front" title="잔류장소 일괄 이동" />
          <Row>
            <Grow style={{ flex: "0 0 140px" }}>
              <UISelectField
                aria-label="학년"
                value={currentSeatChangeGrade ? String(currentSeatChangeGrade) : ""}
                onChange={(e) => {
                  close();
                  setCurrentSeatChangeGrade(
                    e.target.value === "" ? undefined : parseInt(e.target.value),
                  );
                }}
                options={[
                  { value: "", label: "학년 선택" },
                  { value: "1", label: "1학년" },
                  { value: "2", label: "2학년" },
                  { value: "3", label: "3학년" },
                ]}
              />
            </Grow>
            <Grow style={{ flex: "3 1 0" }}>
              <UIInput
                aria-label="이동할 장소"
                onChange={(e) => setCurrentSeatChangeLocation(e.target.value)}
                value={currentSeatChangeLocation}
                placeholder="장소 입력..."
              />
            </Grow>
          </Row>
          <UIButton
            fullWidth
            disabled={currentSeatChangeGrade === undefined || currentSeatChangeLocation == ""}
            onClick={() => {
              const targets = stayApplies?.filter(
                (apply) => apply.user.grade === currentSeatChangeGrade,
              );
              if (!targets || targets.length === 0) {
                showToast("해당 학년의 잔류자가 없습니다.", "warning");
                return;
              }

              if (
                !confirm(
                  `정말로 ${currentSeatChangeGrade}학년 ${targets.length}명의 잔류장소를 '${currentSeatChangeLocation}'(으)로 일괄 변경하시겠습니까?`,
                )
              )
                return;

              const to = currentSeatChangeLocation;
              changeStaySeat(
                targets.map((apply) => apply.id),
                to,
              )
                .then(() => {
                  showToast("잔류장소 일괄 이동이 완료되었습니다.", "info");
                  setCurrentSeatChangeGrade(undefined);
                  setCurrentSeatChangeLocation("");
                })
                .catch((e) => {
                  showToast(e, "danger");
                });
            }}
          >
            잔류장소 일괄 이동
          </UIButton>
        </Panel>
        <Panel>
          <UISectionHeader size="Small" leftIcon="download" title="파일 내보내기" />
          <Row>
            <Grow>
              <UISelectField
                aria-label="내보내기 형식"
                value={currentSelectedFileOutput}
                onChange={(e) => setCurrentSelectedFileOutput(e.target.value)}
                options={[
                  { value: "", label: "선택하세요.." },
                  { value: "in", label: "내부용" },
                  { value: "out", label: "외부용 (엑셀)" },
                  { value: "out_pdf", label: "외부용 (PDF)" },
                  { value: "dorm", label: "생활관용" },
                ]}
              />
            </Grow>
            <UIButton
              tone="Grayscale"
              variant="Secondary"
              leadingIcon="download"
              onClick={async () => {
                const exportApplies = stayApplies?.filter(
                  (apply) =>
                    apply.id !== "new" &&
                    (filterGender === undefined ||
                      apply.user.gender === (filterGender ? "male" : "female")),
                );
                if (currentSelectedFileOutput === "") {
                  showToast("내보내기 형식을 선택하세요.", "danger");
                } else if (currentSelectedFileOutput === "in") {
                  if (exportApplies && currentStay) {
                    await updateScreen();
                    ExportStayAppliesToExcel(currentStay, exportApplies);
                  } else showToast("내보낼 데이터가 없습니다.", "warning");
                } else if (currentSelectedFileOutput === "out") {
                  if (exportApplies && currentStay) {
                    await updateScreen();
                    stay2excel(exportApplies, currentStay, { masking: true });
                  } else showToast("내보낼 데이터가 없습니다.", "warning");
                } else if (currentSelectedFileOutput === "out_pdf") {
                  if (exportApplies && currentStay) {
                    await updateScreen();
                    stay2pdf(
                      exportApplies,
                      currentStay,
                      { masking: true },
                      `외부용 잔류 현황 (${currentStay.stay_from} ~ ${currentStay.stay_to}).pdf`,
                    );
                  } else showToast("내보낼 데이터가 없습니다.", "warning");
                } else if (currentSelectedFileOutput === "dorm") {
                  if (exportApplies && currentStay) {
                    await updateScreen();
                    stay2excel(exportApplies, currentStay, { masking: false });
                  } else showToast("내보낼 데이터가 없습니다.", "warning");
                }
              }}
            >
              내보내기
            </UIButton>
          </Row>
        </Panel>
      </ControllerContainer>

      <SelectionDialog
        isOpen={!!selectedApply && !isClosing}
        closeAction={() => close()}
        onOpen={() => {}}
      >
        {selectedApply && stayApplies ? (
          <>
            <StayApplyDetail>
              <StayApplyHeader>
                <UIHeader
                  titleAs="h2"
                  subTitle={selectedApply.id === "new" ? "새 잔류 신청" : "잔류 신청 수정"}
                  title={`${selectedApply.user.grade}${selectedApply.user.class}${("0" + selectedApply.user.number).slice(-2)} ${selectedApply?.user.name}`}
                />
                <div>
                  <UISegmentedControl
                    aria-label="잔류 위치"
                    fullWidth={false}
                    items={[
                      { label: "열람실", value: "seat" },
                      { label: "좌석 미선택", value: "none" },
                    ]}
                    value={selectedApplySeat === true ? "seat" : "none"}
                    onChange={(value) => setSelectedApplySeat(value === "seat")}
                  />
                </div>
              </StayApplyHeader>
              {selectedApplySeat ? (
                <SeatBox ref={seatBoxRef}>
                  {seatLayout ? (
                    (() => {
                      const renderSection = (columns: { name: string; max_row: number }[]) => {
                        const grouped: { name: string; max_row: number }[][] = [];
                        for (let i = 0; i < columns.length; i += 2) {
                          grouped.push(columns.slice(i, i + 2));
                        }
                        return grouped.map((group, idx) => (
                          <div key={idx} style={{ marginBottom: "16px" }}>
                            {group.map((col) => {
                              const row = Array.from(
                                { length: col.max_row },
                                (_, i) => `${col.name}${i + 1}`,
                              );
                              return (
                                <SeatRow $seat={selectedApply.stay_seat} key={col.name}>
                                  {row.map((seat: string, seatIdx) => {
                                    const isActive =
                                      currentStay?.stay_seat_preset.stay_seat_preset_range.some(
                                        (target) =>
                                          isInRange(target.range.split(":"), seat) &&
                                          target.target ===
                                            `${selectedApply.user.grade}_${selectedApply.user.gender}`,
                                      );
                                    const taken = stayApplies.find(
                                      (sapply) =>
                                        sapply.stay_seat === seat &&
                                        sapply.stay_seat !== selectedApply.stay_seat,
                                    );
                                    return (
                                      <span
                                        id={seat}
                                        ref={selectedApply.stay_seat === seat ? seatRef : null}
                                        className={[
                                          isActive || taken ? "active" : "inactive",
                                          taken ? `taken-${taken.user.grade}` : "notTaken",
                                        ].join(" ")}
                                        onClick={() =>
                                          setSelectedApply((p) => ({ ...p!, stay_seat: seat }))
                                        }
                                        key={seat}
                                        style={{
                                          marginRight:
                                            (seatIdx + 1) % 9 === 0 && seatIdx !== row.length - 1
                                              ? "20px"
                                              : undefined,
                                        }}
                                      >
                                        {taken ? taken.user.name.replace(/[0-9]/g, "") : seat}
                                      </span>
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
                          <div style={{ paddingLeft: "calc(9 * (4.5dvw + 8px) + 20px)" }}>
                            {renderSection(seatLayout.right_columns)}
                          </div>
                        </>
                      );
                    })()
                  ) : (
                    <EmptyState>좌석 정보를 불러오는 중...</EmptyState>
                  )}
                </SeatBox>
              ) : (
                <UIInput
                  type="text"
                  leadingIcon="door_front"
                  aria-label="잔류 위치"
                  placeholder="좌석 미선택 사유나 잔류 위치를 입력하세요."
                  value={
                    currentStay?.stay_seat_preset.stay_seat_preset_range.some((target) =>
                      isInRange(target.range.split(":"), selectedApply.stay_seat),
                    )
                      ? ""
                      : selectedApply.stay_seat
                  }
                  onChange={(e) => {
                    selectedApply.stay_seat = e.target.value;
                    setSelectedApply({ ...selectedApply });
                  }}
                />
              )}
              <UISectionHeader
                size="Small"
                leftIcon="schedule"
                title="외출"
                value={`${selectedApply.outing.length}건`}
                titleAs="h3"
              />
              <OutingBox>
                {selectedApply.outing.map((outing) => {
                  const modify = (deleteTarget?: Outing) => {
                    setSelectedApply((p) => {
                      if (deleteTarget)
                        return {
                          ...p!,
                          outing: p!.outing.filter((p2) => p2.id !== deleteTarget.id),
                        };
                      else
                        return {
                          ...p!,
                          outing: p!.outing.map((o) => {
                            return o.id === outing.id
                              ? {
                                  ...outing,
                                }
                              : o;
                          }),
                        };
                    });
                  };

                  return (
                    <OutingCard key={outing.id}>
                      <Row>
                        <Grow>
                          <UIInput
                            type="text"
                            aria-label="외출 사유"
                            onChange={(e) => {
                              outing.reason = e.target.value;
                              modify();
                            }}
                            value={outing.reason}
                            placeholder="외출 사유를 입력하세요.."
                          />
                        </Grow>
                        <div>
                          <UISegmentedControl
                            aria-label="외출 승인"
                            fullWidth={false}
                            items={[
                              { label: "허가", value: "approved" },
                              { label: "검토", value: "review" },
                              { label: "불허", value: "rejected" },
                            ]}
                            value={
                              outing.approved === true
                                ? "approved"
                                : outing.approved === null
                                  ? "review"
                                  : "rejected"
                            }
                            onChange={(value) => {
                              outing.approved =
                                value === "approved" ? true : value === "review" ? null : false;
                              modify();
                            }}
                          />
                        </div>
                        <UIButton
                          size="Small"
                          tone="Negative"
                          variant="Secondary"
                          leadingIcon="delete"
                          onClick={() => {
                            modify(outing);
                          }}
                        >
                          삭제
                        </UIButton>
                      </Row>
                      {(() => {
                        const isAllDay = outing.from === null && outing.to === null;
                        const stayFrom = currentStay?.stay_from.slice(0, 10);
                        const stayTo = currentStay?.stay_to.slice(0, 10);

                        const switchMode = (next: "range" | "allday") => {
                          if ((next === "allday") === isAllDay) return;
                          if (next === "allday") {
                            // 시간 지정 값은 기억해 두었다가 다시 돌아오면 복원
                            outingRangeMemo.current[outing.id] = {
                              from: outing.from,
                              to: outing.to,
                            };
                            outing.outing_date = outing.from
                              ? toLocalInput(outing.from).slice(0, 10)
                              : (stayFrom ?? null);
                            outing.from = null;
                            outing.to = null;
                          } else {
                            const memo = outingRangeMemo.current[outing.id];
                            outing.from = memo?.from ?? "";
                            outing.to = memo?.to ?? "";
                            outing.outing_date = null;
                          }
                          modify();
                        };

                        const fillSelfDevelopment = () => {
                          if (!currentStay) return;
                          const stayFromDate = new Date(currentStay.stay_from);
                          const stayToDate = new Date(currentStay.stay_to);

                          // 잔류 기간 중 일요일 (없으면 직전 일요일)
                          let sunday = new Date(stayFromDate);
                          while (sunday.getDay() !== 0) {
                            sunday.setDate(sunday.getDate() + 1);
                          }
                          if (sunday > stayToDate) {
                            sunday = new Date(stayFromDate);
                            while (sunday.getDay() !== 0) {
                              sunday.setDate(sunday.getDate() - 1);
                            }
                          }

                          // 일요일 10:20 ~ 14:00
                          const fromTime = new Date(sunday);
                          fromTime.setHours(10, 20, 0, 0);
                          const toTime = new Date(sunday);
                          toTime.setHours(14, 0, 0, 0);

                          outing.reason = "자기계발외출";
                          outing.from = fromTime.toISOString();
                          outing.to = toTime.toISOString();
                          outing.outing_date = null;
                          modify();
                        };

                        return (
                          <>
                            <OutingModeRow>
                              <UISegmentedControl<"range" | "allday">
                                aria-label="외출 시간 방식"
                                fullWidth={false}
                                value={isAllDay ? "allday" : "range"}
                                onChange={switchMode}
                                items={[
                                  { label: "시간 지정", value: "range", leadingIcon: "schedule" },
                                  {
                                    label: "하루종일",
                                    value: "allday",
                                    leadingIcon: "calendar_today",
                                  },
                                ]}
                              />
                              <UITextButton
                                size="Small"
                                tone="Accent"
                                leadingIcon="draw"
                                onClick={fillSelfDevelopment}
                              >
                                자기계발외출로 채우기
                              </UITextButton>
                            </OutingModeRow>
                            {isAllDay ? (
                              <UIField
                                title="외출 날짜"
                                subLabel={
                                  stayFrom && stayTo
                                    ? `잔류 기간(${stayFrom} ~ ${stayTo}) 안의 날짜를 선택하세요. 하루 동안 외출로 처리됩니다.`
                                    : "하루 동안 외출로 처리됩니다."
                                }
                              >
                                <UIInput
                                  type="date"
                                  leadingIcon="calendar_today"
                                  aria-label="외출 날짜"
                                  value={outing.outing_date ?? ""}
                                  min={stayFrom}
                                  max={stayTo}
                                  error={
                                    !!outing.outing_date &&
                                    !!stayFrom &&
                                    !!stayTo &&
                                    (outing.outing_date < stayFrom || outing.outing_date > stayTo)
                                  }
                                  onChange={(e) => {
                                    outing.outing_date = e.target.value || null;
                                    modify();
                                  }}
                                  onFocus={(e) => (e.target as HTMLInputElement).showPicker?.()}
                                />
                              </UIField>
                            ) : (
                              <RangeRow>
                                <UIField title="시작">
                                  <UIInput
                                    type="datetime-local"
                                    aria-label="외출 시작"
                                    onChange={(e) => {
                                      outing.from = fromLocalInput(e.target.value);
                                      outing.outing_date = null;
                                      modify();
                                    }}
                                    onFocus={(e) => (e.target as HTMLInputElement).showPicker?.()}
                                    value={toLocalInput(outing.from)}
                                    step={600}
                                    min="2025-01-01T00:00"
                                  />
                                </UIField>
                                <RangeArrow aria-hidden="true">
                                  <UIIcon name="arrow_forward" size={20} />
                                </RangeArrow>
                                <UIField title="종료">
                                  <UIInput
                                    type="datetime-local"
                                    aria-label="외출 종료"
                                    onChange={(e) => {
                                      outing.to = fromLocalInput(e.target.value);
                                      outing.outing_date = null;
                                      modify();
                                    }}
                                    onFocus={(e) => (e.target as HTMLInputElement).showPicker?.()}
                                    value={toLocalInput(outing.to)}
                                    step={600}
                                    min="2025-01-01T00:00"
                                  />
                                </UIField>
                              </RangeRow>
                            )}
                          </>
                        );
                      })()}
                      <Row>
                        <RangeLabel>식사 취소</RangeLabel>
                        <CheckBox
                          text="아침 취소"
                          canceled={outing.breakfast_cancel}
                          onClick={() => {
                            outing.breakfast_cancel = !outing.breakfast_cancel;
                            modify();
                          }}
                        />
                        <CheckBox
                          text="점심 취소"
                          canceled={outing.lunch_cancel}
                          onClick={() => {
                            outing.lunch_cancel = !outing.lunch_cancel;
                            modify();
                          }}
                        />
                        <CheckBox
                          text="저녁 취소"
                          canceled={outing.dinner_cancel}
                          onClick={() => {
                            outing.dinner_cancel = !outing.dinner_cancel;
                            modify();
                          }}
                        />
                      </Row>
                    </OutingCard>
                  );
                })}
                {selectedApply.outing.length === 0 && (
                  <EmptyState>외출 신청이 없습니다.</EmptyState>
                )}
              </OutingBox>
              <UIButtonGroup>
                <UIButton
                  tone="Grayscale"
                  variant="Secondary"
                  leadingIcon="add"
                  onClick={() => {
                    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                    // @ts-expect-error
                    setSelectedApply((p) => {
                      return {
                        ...p!,
                        outing: [
                          ...p!.outing,
                          {
                            id: makeid(10),
                            reason: "",
                            breakfast_cancel: false,
                            lunch_cancel: false,
                            dinner_cancel: false,
                            from: "",
                            to: "",
                            outing_date: null,
                            approved: true,
                          },
                        ],
                      };
                    });
                  }}
                >
                  외출추가
                </UIButton>
                <UIButton
                  tone="Negative"
                  variant="Secondary"
                  leadingIcon="delete"
                  onClick={() => deleteApply(selectedApply!.id)}
                >
                  삭제하기
                </UIButton>
                <UIButton leadingIcon="check" onClick={() => edit()}>
                  {selectedApply?.id == "new" ? "생성하기" : "수정하기"}
                </UIButton>
              </UIButtonGroup>
            </StayApplyDetail>
          </>
        ) : null}
      </SelectionDialog>
    </Wrapper>
  );
}

export default ApplyStayPage;
