import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { useEffect, useRef, useState } from "react";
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
import {
  UIBadge,
  UIButton,
  UIChipGroup,
  UIField,
  UIIcon,
  UIIconButton,
  UIInput,
  UISectionHeader,
  UISegmentedControl,
  UISelect,
  UITextButton,
} from "../../components/ui";
import { EmptyState } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { interaction, typo } from "../../styles/mixins.ts";
import { makeid } from "../../utils/makeid.ts";
import { seatLayoutToPng } from "../../utils/seatLayout2png.ts";
import { ExportStayAppliesToExcel } from "../../utils/stay2excel.ts";
import { stay2excel } from "../../utils/stay2format.ts";
import { stay2pdf } from "../../utils/stay2pdf.ts";
import { isInRange } from "../../utils/staySeatUtil.ts";

const Wrapper = styled.div`
  height: 100%;
  width: 100%;

  display: grid;
  grid-template-columns: minmax(400px, 42%) minmax(0, 1fr);
  gap: ${({ theme }) => theme.Component.Spacing[550]};
  padding: ${({ theme }) => theme.Component.Spacing[550]};

  @media (max-width: 1200px) {
    grid-template-columns: minmax(0, 1fr);
    height: auto;
    min-height: 100%;
    overflow-y: auto;
    gap: ${({ theme }) => theme.Component.Spacing[400]};
    padding: ${({ theme }) => theme.Component.Spacing[300]};
  }
`;

const LeftColumn = styled.div`
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[400]};
`;

/** 회색 영역 (Background/Secondary) */
const Area = styled.section`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) => theme.Component.Spacing[500]};
  border-radius: ${({ theme }) => theme.Component.Radius[600]};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
`;

const ListArea = styled(Area)`
  flex: 1 1 auto;
  min-height: 280px;
`;

/** 흰 카드 (회색 영역 안) */
const Card = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) => `${theme.Component.Spacing[400]} ${theme.Component.Spacing[500]}`};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
`;

const CardTitle = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Callout", "strong")}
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

const FilterBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding: ${({ theme }) => theme.Component.Spacing[300]};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
`;

const ApplicantList = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[150]};
  overflow-y: auto;
  margin-right: -${({ theme }) => theme.Component.Spacing[200]};
  padding-right: ${({ theme }) => theme.Component.Spacing[200]};
`;

const ApplicantRow = styled.button<{ $selected: boolean }>`
  flex-shrink: 0;
  width: 100%;
  min-height: 52px;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding: ${({ theme }) => `${theme.Component.Spacing[200]} ${theme.Component.Spacing[400]} ${theme.Component.Spacing[200]} ${theme.Component.Spacing[500]}`};
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  text-align: left;
  cursor: pointer;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  box-shadow: inset 0 0 0 ${({ $selected }) => ($selected ? "2px" : "0px")}
    ${({ theme }) => theme.Colors.Core.Brand.Primary};
  ${interaction()}

  > span:first-child {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    ${typo("Callout", "strong")}
  }
`;

const BadgeSlot = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  gap: ${({ theme }) => theme.Component.Spacing[100]};
`;

const EditorArea = styled(Area)`
  position: relative;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: 0;

  @media (max-width: 1200px) {
    overflow: visible;
  }
`;

const EditorHeader = styled(Card)`
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
`;

const EditorTitle = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Headline", "strong")}
`;

const EditorActions = styled.div`
  margin-left: auto;
  display: flex;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
`;

const EditorEmpty = styled.div`
  flex: 1 1 auto;
  min-height: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  text-align: center;
  ${typo("Callout", "regular")}
`;

const SeatBox = styled.div`
  flex: 0 0 auto;
  height: 260px;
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

const OutingCard = styled.div`
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) => `${theme.Component.Spacing[400]} ${theme.Component.Spacing[500]}`};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};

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

const OutingFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
`;

const SaveBar = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 2;
  margin: auto -${({ theme }) => theme.Component.Spacing[200]} 0;
  padding: ${({ theme }) => `${theme.Component.Spacing[300]} ${theme.Component.Spacing[200]} ${theme.Component.Spacing[500]}`};
  background: linear-gradient(
    to bottom,
    transparent,
    ${({ theme }) => theme.Colors.Background.Standard.Secondary} 24px
  );
`;

const SaveBarInner = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) => `${theme.Component.Spacing[300]} ${theme.Component.Spacing[300]} ${theme.Component.Spacing[300]} ${theme.Component.Spacing[500]}`};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  border: 1px solid ${({ theme }) => theme.Colors.Line.Outline};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  box-shadow: ${({ theme }) => theme.Component.Shadow.floating};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Callout", "regular")}

  > span {
    flex: 1 1 auto;
    min-width: 0;
  }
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
  const [editorSnapshot, setEditorSnapshot] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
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

  /** 편집 패널에 불러온 시점의 내용 (변경 여부 비교용) */
  const snapshotOf = (apply: StayApply) =>
    JSON.stringify({ seat: apply.stay_seat, outing: apply.outing });
  const isNew = selectedApply?.id === "new";
  const isDirty = selectedApply !== null && (isNew || editorSnapshot !== snapshotOf(selectedApply));

  const confirmDiscard = () =>
    !isDirty || window.confirm("저장하지 않은 변경사항이 있습니다. 변경사항을 버릴까요?");

  const isSeatInLayout = (seat: string): boolean => {
    if (!seatLayout) return false;
    const letter = seat.charAt(0);
    const num = parseInt(seat.slice(1), 10);
    return [...seatLayout.left_columns, ...seatLayout.right_columns].some(
      (col) => col.name === letter && num >= 1 && num <= col.max_row,
    );
  };

  /** 편집 패널에 신청을 불러옵니다. (깊은 복사본을 편집) */
  const loadEditor = (apply: StayApply | null) => {
    if (!apply) {
      setSelectedApply(null);
      setEditorSnapshot(null);
      return;
    }
    const copy: StayApply = JSON.parse(JSON.stringify(apply));
    setSelectedApply(copy);
    setEditorSnapshot(snapshotOf(copy));
    setSelectedApplySeat(copy.id === "new" ? true : isSeatInLayout(copy.stay_seat));
  };

  const openEditor = (apply: StayApply) => {
    if (selectedApply?.id === apply.id) return;
    if (!confirmDiscard()) return;
    loadEditor(apply);
  };

  const revertEditor = () => {
    if (!selectedApply) return;
    if (isNew) {
      loadEditor(null);
      return;
    }
    const original = stayApplies?.find((a) => a.id === selectedApply.id);
    loadEditor(original ?? null);
  };

  const addOuting = () => {
    setSelectedApply((p) =>
      p
        ? {
            ...p,
            outing: [
              ...p.outing,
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
                audit_reason: "",
              } as Outing,
            ],
          }
        : p,
    );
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
          loadEditor(null);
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
        // 저장된 내용을 새 기준으로 삼아 패널은 그대로 유지
        setEditorSnapshot(snapshotOf(selectedApply));
        updateScreen();
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const deleteApply = (id: string) => {
    if (id === "new") {
      loadEditor(null);
      return;
    }

    if (!confirm("정말 삭제하시겠습니까?")) return;

    deleteStayApply(id)
      .then(() => {
        showToast("성공했습니다.", "info");
        loadEditor(null);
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

  const applicantLabel = (a: StayApply) =>
    `${a.user.grade}${a.user.class}${("0" + a.user.number).slice(-2)} ${a.user.name}`;

  const filtersActive =
    filterGrade !== undefined || filterGender !== undefined || filterState !== undefined;

  const filteredApplies = (stayApplies ?? []).filter(
    (a) =>
      applicantLabel(a).indexOf(filterText) !== -1 &&
      (filterState === undefined || a.outing.some((o) => o.approved === filterState)) &&
      (filterGrade === undefined ||
        (filterGrade === true && a.user.grade === 1) ||
        (filterGrade === null && a.user.grade === 2) ||
        (filterGrade === false && a.user.grade === 3)) &&
      (filterGender === undefined ||
        (filterGender === true && a.user.gender === "male") ||
        (filterGender === false && a.user.gender === "female")),
  );

  const seatBadge = (apply: StayApply) => {
    const seat = apply.stay_seat;
    if (seat && seat !== "null" && isSeatInLayout(seat))
      return <UIBadge tone="Accent">{seat}</UIBadge>;
    return <UIBadge tone="Grayscale">{seat && seat !== "null" ? seat : "좌석 미선택"}</UIBadge>;
  };

  /** 외출 처리 상태 요약: 대기가 하나라도 있으면 대기 → 반려 → 허가 */
  const outingBadge = (apply: StayApply) => {
    if (apply.outing.length === 0) return null;
    if (apply.outing.some((o) => o.approved === null))
      return <UIBadge tone="Warning">대기</UIBadge>;
    if (apply.outing.some((o) => o.approved === false))
      return <UIBadge tone="Negative">반려</UIBadge>;
    return <UIBadge tone="Positive">허가</UIBadge>;
  };

  const runExport = async () => {
    const exportApplies = stayApplies?.filter(
      (apply) =>
        apply.id !== "new" &&
        (filterGender === undefined || apply.user.gender === (filterGender ? "male" : "female")),
    );
    if (currentSelectedFileOutput === "") {
      showToast("내보내기 형식을 선택하세요.", "danger");
      return;
    }
    if (!exportApplies || !currentStay) {
      showToast("내보낼 데이터가 없습니다.", "warning");
      return;
    }
    await updateScreen();
    if (currentSelectedFileOutput === "in") {
      ExportStayAppliesToExcel(currentStay, exportApplies);
    } else if (currentSelectedFileOutput === "out") {
      stay2excel(exportApplies, currentStay, { masking: true });
    } else if (currentSelectedFileOutput === "out_pdf") {
      stay2pdf(
        exportApplies,
        currentStay,
        { masking: true },
        `외부용 잔류 현황 (${currentStay.stay_from} ~ ${currentStay.stay_to}).pdf`,
      );
    } else if (currentSelectedFileOutput === "dorm") {
      stay2excel(exportApplies, currentStay, { masking: false });
    } else if (currentSelectedFileOutput === "seat") {
      if (!seatLayout) {
        showToast("좌석 정보를 불러오는 중입니다.", "warning");
        return;
      }
      const dataUrl = await seatLayoutToPng(seatLayout, currentStay, exportApplies);
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${currentStay.name} 좌석 배치도.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <Wrapper>
      <LeftColumn>
        <ListArea>
          <UISelect
            aria-label="잔류 일정"
            leadingIcon="calendar_month"
            value={String(currentStayIndex)}
            disabled={stayList === null}
            onChange={(e) => {
              if (!confirmDiscard()) return;
              loadEditor(null);
              setCurrentStayIndex(parseInt(e.target.value, 10));
            }}
            options={
              stayList !== null
                ? stayList.map((stay, index) => ({
                    value: String(index),
                    label: `${stay.name} (${stay.stay_from} ~ ${stay.stay_to})`,
                  }))
                : [{ value: "0", label: "불러오는 중..." }]
            }
          />
          <Row style={{ flexWrap: "nowrap" }}>
            <Grow>
              <UIInput
                leadingIcon="search"
                aria-label="잔류자 검색"
                placeholder="학생 검색..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                onClear={() => setFilterText("")}
              />
            </Grow>
            <UIIconButton
              icon="filter"
              tone={showFilters || filtersActive ? "Accent" : "Outline"}
              aria-label="필터"
              aria-expanded={showFilters}
              onClick={() => setShowFilters((v) => !v)}
            />
          </Row>
          {showFilters ? (
            <FilterBox>
              <UIChipGroup
                aria-label="학년"
                items={[
                  {
                    label: `1학년 (${stayApplies?.filter((a) => a.user.grade === 1).length || 0})`,
                    value: "1",
                  },
                  {
                    label: `2학년 (${stayApplies?.filter((a) => a.user.grade === 2).length || 0})`,
                    value: "2",
                  },
                  {
                    label: `3학년 (${stayApplies?.filter((a) => a.user.grade === 3).length || 0})`,
                    value: "3",
                  },
                  { label: `전체 (${stayApplies?.length || 0})`, value: "all" },
                ]}
                value={gradeSegmentValue}
                onChange={(value) =>
                  setFilterGrade(
                    value === "1" ? true : value === "2" ? null : value === "3" ? false : undefined,
                  )
                }
              />
              <UIChipGroup
                aria-label="성별"
                items={[
                  {
                    label: `남자 (${stayApplies?.filter((a) => a.user.gender === "male").length || 0})`,
                    value: "male",
                  },
                  {
                    label: `여자 (${stayApplies?.filter((a) => a.user.gender === "female").length || 0})`,
                    value: "female",
                  },
                  { label: `전체 (${stayApplies?.length || 0})`, value: "all" },
                ]}
                value={genderSegmentValue}
                onChange={(value) =>
                  setFilterGender(value === "male" ? true : value === "female" ? false : undefined)
                }
              />
              <UIChipGroup
                aria-label="외출 상태"
                items={[
                  { label: "외출 허가", value: "approved" },
                  { label: "외출 대기", value: "review" },
                  { label: "외출 반려", value: "rejected" },
                  { label: "전체", value: "all" },
                ]}
                value={stateSegmentValue}
                onChange={(value) =>
                  setFilterState(
                    value === "approved"
                      ? true
                      : value === "review"
                        ? null
                        : value === "rejected"
                          ? false
                          : undefined,
                  )
                }
              />
            </FilterBox>
          ) : null}
          <UISectionHeader
            size="Small"
            title="잔류 신청자"
            value={stayApplies ? `${filteredApplies.length} / ${stayApplies.length}명` : undefined}
          />
          <ApplicantList>
            {stayApplies === null ? (
              <Loading />
            ) : filteredApplies.length === 0 ? (
              <EmptyState>
                {stayApplies.length === 0 ? "신청자가 없습니다." : "조건에 맞는 신청자가 없습니다."}
              </EmptyState>
            ) : (
              filteredApplies.map((apply) => (
                <ApplicantRow
                  key={apply.id}
                  type="button"
                  $selected={selectedApply?.id === apply.id}
                  aria-current={selectedApply?.id === apply.id ? "true" : undefined}
                  onClick={() => openEditor(apply)}
                >
                  <span>{applicantLabel(apply)}</span>
                  <BadgeSlot>
                    {seatBadge(apply)}
                    {outingBadge(apply)}
                  </BadgeSlot>
                </ApplicantRow>
              ))
            )}
          </ApplicantList>
        </ListArea>

        <Area>
          <Card>
            <CardTitle>학생 추가</CardTitle>
            <Row style={{ flexWrap: "nowrap" }}>
              <Grow>
                <SearchStudent
                  setNewUser={setNewUser}
                  nameResults={nameResults}
                  setNameResults={setNameResults}
                  nameLoading={nameLoading}
                  setNameLoading={setNameLoading}
                  nameSearch={nameSearch}
                  setNameSearch={setNameSearch}
                />
              </Grow>
              <UIButton
                disabled={newUser === null}
                onClick={() => {
                  if (!confirmDiscard()) return;
                  loadEditor({
                    id: "new",
                    stay_seat: "null",
                    outing: [],
                    user: newUser,
                  } as unknown as StayApply);
                }}
              >
                추가하기
              </UIButton>
            </Row>
          </Card>
          <Card>
            <CardTitle>잔류 장소 일괄 이동</CardTitle>
            <Row style={{ flexWrap: "nowrap" }}>
              <div style={{ flex: "0 0 120px" }}>
                <UISelect
                  aria-label="학년"
                  value={currentSeatChangeGrade ? String(currentSeatChangeGrade) : ""}
                  onChange={(e) =>
                    setCurrentSeatChangeGrade(
                      e.target.value === "" ? undefined : parseInt(e.target.value, 10),
                    )
                  }
                  options={[
                    { value: "", label: "학년" },
                    { value: "1", label: "1학년" },
                    { value: "2", label: "2학년" },
                    { value: "3", label: "3학년" },
                  ]}
                />
              </div>
              <Grow>
                <UIInput
                  aria-label="이동할 장소"
                  onChange={(e) => setCurrentSeatChangeLocation(e.target.value)}
                  value={currentSeatChangeLocation}
                  placeholder="장소 입력..."
                />
              </Grow>
              <UIButton
                disabled={currentSeatChangeGrade === undefined || currentSeatChangeLocation === ""}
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
                  changeStaySeat(
                    targets.map((apply) => apply.id),
                    currentSeatChangeLocation,
                  )
                    .then(() => {
                      showToast("잔류장소 일괄 이동이 완료되었습니다.", "info");
                      setCurrentSeatChangeGrade(undefined);
                      setCurrentSeatChangeLocation("");
                      updateScreen();
                    })
                    .catch((e) => {
                      showToast(e, "danger");
                    });
                }}
              >
                이동하기
              </UIButton>
            </Row>
          </Card>
          <Card>
            <CardTitle>파일 내보내기</CardTitle>
            <Row style={{ flexWrap: "nowrap" }}>
              <Grow>
                <UISelect
                  aria-label="내보내기 형식"
                  value={currentSelectedFileOutput}
                  onChange={(e) => setCurrentSelectedFileOutput(e.target.value)}
                  options={[
                    { value: "", label: "형식을 선택하세요" },
                    { value: "in", label: "내부용 (엑셀)" },
                    { value: "out", label: "외부용 (엑셀)" },
                    { value: "out_pdf", label: "외부용 (PDF)" },
                    { value: "dorm", label: "생활관용 (엑셀)" },
                    { value: "seat", label: "열람실 좌석 배치도 (이미지)" },
                  ]}
                />
              </Grow>
              <UIButton leadingIcon="download" onClick={runExport}>
                내보내기
              </UIButton>
            </Row>
          </Card>
        </Area>
      </LeftColumn>

      <EditorArea aria-label="잔류 신청 편집">
        {selectedApply && stayApplies ? (
          <>
            <EditorHeader>
              <EditorTitle>{applicantLabel(selectedApply)}</EditorTitle>
              {isNew ? <UIBadge tone="Solid">새 신청</UIBadge> : null}
              {seatBadge(selectedApply)}
              {outingBadge(selectedApply)}
              <EditorActions>
                <UIButton
                  size="Small"
                  tone="Accent"
                  variant="Secondary"
                  leadingIcon="add"
                  onClick={addOuting}
                >
                  외출 추가
                </UIButton>
                <UIButton
                  size="Small"
                  tone="Negative"
                  variant="Secondary"
                  leadingIcon="delete"
                  onClick={() => deleteApply(selectedApply.id)}
                >
                  {isNew ? "취소" : "삭제"}
                </UIButton>
              </EditorActions>
            </EditorHeader>

            <Card>
              <UISectionHeader
                size="Small"
                leftIcon="chart"
                title="잔류 위치"
                titleAs="h3"
                trailing={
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
                }
              />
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
            </Card>

            <UISectionHeader
              size="Small"
              leftIcon="schedule"
              title="외출"
              value={`${selectedApply.outing.length}건`}
              titleAs="h3"
            />
            {selectedApply.outing.length === 0 ? (
              <Card>
                <EmptyState style={{ minHeight: 96 }}>외출 신청이 없습니다.</EmptyState>
              </Card>
            ) : (
              selectedApply.outing.map((outing) => {
                const modify = (deleteTarget?: Outing) => {
                  setSelectedApply((p) => {
                    if (deleteTarget)
                      return {
                        ...p!,
                        outing: p!.outing.filter((p2) => p2.id !== deleteTarget.id),
                      };
                    return {
                      ...p!,
                      outing: p!.outing.map((o) => (o.id === outing.id ? { ...outing } : o)),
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
                    <OutingFooter>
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
                      <UISegmentedControl
                        aria-label="외출 승인"
                        fullWidth={false}
                        items={[
                          { label: "허가", value: "approved" },
                          { label: "대기", value: "review" },
                          { label: "반려", value: "rejected" },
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
                    </OutingFooter>
                  </OutingCard>
                );
              })
            )}

            <SaveBar>
              {isDirty ? (
                <SaveBarInner role="status">
                  <span>
                    {isNew
                      ? "새 잔류 신청을 아직 저장하지 않았습니다."
                      : "잔류 신청에 저장하지 않은 변경사항이 있습니다."}
                  </span>
                  <UIButton
                    size="Small"
                    tone="Grayscale"
                    variant="Secondary"
                    onClick={revertEditor}
                  >
                    {isNew ? "취소" : "되돌리기"}
                  </UIButton>
                  <UIButton size="Small" leadingIcon="check" onClick={() => edit()}>
                    {isNew ? "신청 생성" : "변경사항 저장"}
                  </UIButton>
                </SaveBarInner>
              ) : null}
            </SaveBar>
          </>
        ) : (
          <EditorEmpty>
            <UIIcon name="person" size={40} />
            왼쪽 목록에서 학생을 선택하면 잔류 신청을 편집할 수 있습니다.
            <br />새 신청은 "학생 추가"에서 만들 수 있습니다.
          </EditorEmpty>
        )}
      </EditorArea>
    </Wrapper>
  );
}

export default ApplyStayPage;
