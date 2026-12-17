import { useEffect, useState } from "react";
import styled from "styled-components";
import { getPersonalInformation, type PersonalInformation } from "../../api/auth.ts";
import {
  auditFrigo,
  createFrigoApply,
  type FrigoApply,
  type FrigoApplyPayload,
  type FrigoTiming,
  getFrigoApplies,
} from "../../api/frigo.ts";
import { searchUser, type User } from "../../api/user.ts";
import Loading from "../../components/Loading.tsx";
import { SuggestBox, SuggestItem } from "../../components/SearchStudent.tsx";
import {
  UIButton,
  UIChipGroup,
  UIInput,
  UIItemList,
  UISectionHeader,
  UISegmentedControl,
  UISelect,
} from "../../components/ui";
import { Panel } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { ExportFrigoAppliesToExcel } from "../../utils/frigo2excel.ts";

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

const ApplyList = styled.div`
  width: 62%;
  min-width: 0;
  height: 100%;

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};

  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  padding: ${({ theme }) => theme.Component.Spacing[300]};
  overflow-y: auto;

  @media (max-width: 900px) {
    width: 100%;
    height: auto;
    min-height: 21.25rem;
  }
`;

const ControllerBox = styled.div`
  flex: 1;
  min-width: 0;
  height: 100%;

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[400]};

  @media (max-width: 900px) {
    height: auto;
  }
`;

const Apply = styled(UIItemList)`
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};

  @media (max-width: 1200px) {
    flex-wrap: wrap;
  }
`;

const ApplyActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  flex-wrap: wrap;
`;

const TimingSelect = styled(UISelect)`
  width: 15rem;
`;

const InputWrapper = styled.div`
  position: relative;
  width: 100%;
`;

const TIMING_OPTIONS: { label: string; value: FrigoTiming }[] = [
  { label: "방과후", value: "afterschool" },
  { label: "저녁시간", value: "dinner" },
  { label: "야간자율학습 1타임 이후", value: "after_1st_study" },
  { label: "야간자율학습 2타임 이후", value: "after_2nd_study" },
];

type AuditValue = "approved" | "pending" | "rejected";
const toAudit = (approved: boolean | null | undefined): AuditValue =>
  approved === true ? "approved" : approved === false ? "rejected" : "pending";
const fromAudit = (v: AuditValue): boolean | null =>
  v === "approved" ? true : v === "rejected" ? false : null;

function FrigoPage() {
  const { showToast } = useToast();

  // Type for student user suggestion results
  type StudentUser = User & PersonalInformation;

  const [nameSearch, setNameSearch] = useState<string>("");

  const [newUser, setNewUser] = useState<User | null>(null);
  const [newReason, setNewReason] = useState<string | null>(null);
  const [newTiming, setNewTiming] = useState<FrigoTiming | null>(null);

  const [filterName, setFilterName] = useState<string>("");
  const [filterGrade, setFilterGrade] = useState<1 | 2 | 3 | null>(null);
  const [filterGender, setFilterGender] = useState<"male" | "female" | null>(null);
  const [filterState, setFilterState] = useState<boolean | null | undefined>(undefined);

  const [isSuggestOpen, setIsSuggestOpen] = useState(false);
  const [nameResults, setNameResults] = useState<StudentUser[]>([]);
  const [nameLoading, setNameLoading] = useState<boolean>(false);

  const [applies, setApplies] = useState<FrigoApply[] | null>(null);

  const canApply = !(newUser === null || newTiming === null || newReason === null);

  const updateScreen = () => {
    getFrigoApplies()
      .then((data) => {
        setApplies(data);
      })
      .catch((e) => {
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const apply = () => {
    if (newTiming === null || newUser === null || newReason === null) return;
    createFrigoApply({ timing: newTiming, user: newUser.id, reason: newReason })
      .then(() => {
        showToast("성공했습니다.", "info");
        updateScreen();
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const updateFrigo = (data: FrigoApplyPayload) => {
    createFrigoApply(data)
      .then(() => {
        showToast("성공했습니다.", "info");
        updateScreen();
      })
      .catch((e) => {
        console.error(e);
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const updateState = (id: string, state: boolean | null) => {
    auditFrigo(id, state)
      .then(() => {
        showToast("성공했습니다.", "info");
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

  useEffect(() => {
    setIsSuggestOpen(!!nameSearch);
  }, [nameSearch]);

  useEffect(() => {
    let alive = true;
    if (!nameSearch) {
      setNameResults([]);
      return;
    }
    const t = setTimeout(async () => {
      setNameLoading(true);
      const res = await searchUser(nameSearch);
      if (!alive) return;
      if (res && res.length) {
        const emails = res.map((r) => r.email).filter(Boolean) as string[];
        try {
          const personals = emails.length ? await getPersonalInformation(emails) : [];
          const merged = res.map((r, i) =>
            personals[i] ? ({ ...r, ...personals[i] } as StudentUser) : (r as StudentUser),
          );
          setNameResults(merged);
        } catch {
          setNameResults(res as StudentUser[]);
        }
      } else {
        setNameResults([]);
      }
      setNameLoading(false);
    }, 180);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [nameSearch]);

  const countBy = (pred: (a: FrigoApply) => boolean) => (applies ? applies.filter(pred).length : 0);
  const total = applies?.length ?? 0;

  return (
    <Wrapper>
      <ApplyList>
        {applies !== null ? (
          applies
            .filter(
              (a) =>
                (filterGrade === null || filterGrade === a.user.grade) &&
                (filterGender === null || filterGender === a.user.gender) &&
                (filterState === undefined || filterState === a.approved) &&
                (filterName === "" || a.user.name.includes(filterName)),
            )
            .sort((a, b) => {
              if (a.user.grade !== b.user.grade) return a.user.grade - b.user.grade;
              if (a.user.class !== b.user.class) return a.user.class - b.user.class;
              return a.user.number - b.user.number;
            })
            .map((a) => (
              <Apply
                key={a.id}
                title={`${a.user.grade}${a.user.class}${("0" + a.user.number).slice(-2)} ${a.user.name} (${a.user.gender === "male" ? "남" : "여"})`}
                content={a.reason}
                trailing={
                  <ApplyActions>
                    <TimingSelect
                      aria-label="귀가 시간"
                      value={a.timing}
                      options={TIMING_OPTIONS}
                      onChange={(e) => {
                        updateFrigo({
                          user: a.user.id,
                          timing: e.target.value as FrigoTiming,
                          reason: a.reason,
                        });
                      }}
                    />
                    <UISegmentedControl<AuditValue>
                      aria-label="승인 상태"
                      fullWidth={false}
                      value={toAudit(a.approved)}
                      onChange={(v) => updateState(a.id, fromAudit(v))}
                      items={[
                        { label: "허가", value: "approved" },
                        { label: "검토", value: "pending" },
                        { label: "반려", value: "rejected" },
                      ]}
                    />
                  </ApplyActions>
                }
              />
            ))
        ) : (
          <Loading />
        )}
      </ApplyList>
      <ControllerBox>
        <Panel>
          <UISectionHeader size="Small" leftIcon="add" title="신청하기" />
          <InputWrapper>
            <UIInput
              type="search"
              leadingIcon="search"
              placeholder="학생 이름을 입력해주세요."
              aria-label="학생 검색"
              onFocus={() => setIsSuggestOpen(!!nameSearch)}
              onBlur={() => setTimeout(() => setIsSuggestOpen(false), 120)}
              onChange={(e) => setNameSearch(e.target.value)}
              onClear={() => setNameSearch("")}
              value={nameSearch}
            />
            {isSuggestOpen && (
              <SuggestBox>
                {nameLoading && (
                  <SuggestItem key="loading" onMouseDown={(e) => e.preventDefault()}>
                    <span>검색 중…</span>
                    <span className="meta">잠시만요</span>
                  </SuggestItem>
                )}
                {!nameLoading &&
                  nameResults.slice(0, 12).map((u) => (
                    <SuggestItem
                      key={u.id}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setNewUser(u);
                        setNameSearch(
                          `${u.grade}${u.class}${("0" + u.number).slice(-2)} ${u.name}`,
                        );
                        setIsSuggestOpen(false);
                      }}
                    >
                      <span>
                        {u.grade}
                        {u.class}
                        {("0" + u.number).slice(-2)} {u.name}
                      </span>
                    </SuggestItem>
                  ))}
                {!nameLoading && nameResults.length === 0 && nameSearch && (
                  <SuggestItem key="empty" onMouseDown={(e) => e.preventDefault()}>
                    <span>검색 결과가 없습니다</span>
                    <span className="meta">다른 키워드를 입력해 보세요</span>
                  </SuggestItem>
                )}
              </SuggestBox>
            )}
          </InputWrapper>
          <UIInput
            placeholder="사유를 입력해주세요"
            aria-label="사유"
            onChange={(e) => setNewReason(e.target.value)}
            value={newReason ?? ""}
          />
          <UIChipGroup<FrigoTiming | "">
            tone="Accent"
            aria-label="귀가 시간"
            value={newTiming ?? ""}
            onChange={(v) => setNewTiming(v === "" ? null : v)}
            items={[
              { label: "종례 후", value: "afterschool" },
              { label: "저녁시간", value: "dinner" },
              { label: "야자1T", value: "after_1st_study" },
              { label: "야자2T", value: "after_2nd_study" },
            ]}
          />
          <UIButton fullWidth disabled={!canApply} onClick={() => apply()}>
            신청하기
          </UIButton>
        </Panel>
        <Panel style={{ flex: 1 }}>
          <UISectionHeader size="Small" leftIcon="filter" title="분류" value={`${total}건`} />
          <UIInput
            leadingIcon="search"
            value={filterName}
            onChange={(e) => setFilterName(e.target.value)}
            onClear={() => setFilterName("")}
            placeholder="이름을 입력해주세요."
            aria-label="이름으로 찾기"
          />
          <UIChipGroup
            aria-label="학년"
            value={filterGrade === null ? "all" : String(filterGrade)}
            onChange={(v) => setFilterGrade(v === "all" ? null : (Number(v) as 1 | 2 | 3))}
            items={[
              { label: `1학년 (${countBy((a) => a.user.grade === 1)}건)`, value: "1" },
              { label: `2학년 (${countBy((a) => a.user.grade === 2)}건)`, value: "2" },
              { label: `3학년 (${countBy((a) => a.user.grade === 3)}건)`, value: "3" },
              { label: `모두 (${total}건)`, value: "all" },
            ]}
          />
          <UIChipGroup
            aria-label="성별"
            value={filterGender ?? "all"}
            onChange={(v) => setFilterGender(v === "all" ? null : (v as "male" | "female"))}
            items={[
              { label: `남 (${countBy((a) => a.user.gender === "male")}건)`, value: "male" },
              { label: `여 (${countBy((a) => a.user.gender === "female")}건)`, value: "female" },
              { label: `모두 (${total}건)`, value: "all" },
            ]}
          />
          <UIChipGroup
            aria-label="승인 상태"
            value={filterState === undefined ? "all" : toAudit(filterState)}
            onChange={(v) => setFilterState(v === "all" ? undefined : fromAudit(v as AuditValue))}
            items={[
              { label: `허가 (${countBy((a) => a.approved === true)}건)`, value: "approved" },
              { label: `검토 (${countBy((a) => a.approved === null)}건)`, value: "pending" },
              { label: `불허 (${countBy((a) => a.approved === false)}건)`, value: "rejected" },
              { label: `모두 (${total}건)`, value: "all" },
            ]}
          />
        </Panel>
        <Panel>
          <UISectionHeader size="Small" leftIcon="download" title="파일 내보내기" />
          <UIButton
            tone="Grayscale"
            variant="Secondary"
            leadingIcon="download"
            fullWidth
            onClick={() => {
              ExportFrigoAppliesToExcel(applies?.filter((a) => a.approved === true) || [], {
                filename: `금요귀가 신청 현황(${applies?.[0]?.week ? new Date(new Date(applies[0].week).getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)})`,
              });
            }}
          >
            허가된 신청 엑셀로 내보내기
          </UIButton>
        </Panel>
      </ControllerBox>
    </Wrapper>
  );
}

export default FrigoPage;
