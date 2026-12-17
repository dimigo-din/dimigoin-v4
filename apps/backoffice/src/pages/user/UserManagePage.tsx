import { useEffect, useState } from "react";
import styled from "styled-components";
import {
  PERMISSIONS,
  type Permission,
  parsePermission,
  searchUser,
  setUserPermission,
  type User,
} from "../../api/user.ts";
import Loading from "../../components/Loading.tsx";
import UnsavedChangesBar from "../../components/UnsavedChangesBar.tsx";
import {
  type BadgeTone,
  UIAvatar,
  UIControl,
  UIIcon,
  UIInput,
  UISectionHeader,
} from "../../components/ui";
import { EmptyState } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { typo } from "../../styles/mixins.ts";
import { getErrorMessage } from "../../utils/error.ts";
import {
  activateOnKey,
  Card,
  CardHint,
  CardTitle,
  FormArea,
  List,
  ListArea,
  ListRow,
  RowBadge,
  TitleBar,
  TitleText,
} from "../stay/stayLayout.ts";

const PERMISSION_INFO: Record<Permission, { label: string; hint: string; tone: BadgeTone }> = {
  TEACHER: {
    label: "선생님",
    hint: "잔류 · 금요귀가 · 세탁 · 기상곡 · 시설 관리 메뉴를 사용할 수 있습니다.",
    tone: "Accent",
  },
  DIENEN: {
    label: "디넌",
    hint: "급식 시간 조회 · 미루기 메뉴를 사용할 수 있습니다.",
    tone: "Positive",
  },
  MANAGE_PERMISSION: {
    label: "관리자",
    hint: "유저 관리 메뉴에서 다른 사용자의 권한을 바꿀 수 있습니다.",
    tone: "Negative",
  },
};

/** 화면에 보여주는 순서 */
const PERMISSION_ORDER: Permission[] = ["TEACHER", "DIENEN", "MANAGE_PERMISSION"];

const sameSet = (a: Permission[], b: Permission[]) =>
  a.length === b.length && a.every((p) => b.includes(p));

const genderLabel = (g: User["gender"]) => (g === "male" ? "남" : g === "female" ? "여" : null);

/** "1학년 6반 · 남" 처럼 소속 요약. 정보가 없으면 null */
const affiliation = (u: User) =>
  [u.grade ? `${u.grade}학년` : null, u.class ? `${u.class}반` : null, genderLabel(u.gender)]
    .filter(Boolean)
    .join(" ") || null;

const Wrapper = styled.div`
  height: 100%;
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(20rem, 36%);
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

const PermissionRow = styled.label`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[400]};
  cursor: pointer;

  & + & {
    padding-top: ${({ theme }) => theme.Component.Spacing[300]};
    border-top: 1px solid ${({ theme }) => theme.Colors.Line.Divider};
  }

  > div {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
  }
`;

const UserRow = styled(ListRow)`
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding-left: ${({ theme }) => theme.Component.Spacing[300]};

  /* 공용 ListRow 의 "첫 번째 span 늘이기" 를 아바타에는 적용하지 않음 */
  > span:first-child {
    flex: 0 0 auto;
  }
`;

const UserText = styled.div`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;

  > strong,
  > small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  > strong {
    color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
    ${typo("Body", "strong")}
  }

  > small {
    color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
    ${typo("Body", "regular")}
  }
`;

const Badges = styled.div`
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.Component.Spacing[100]};
`;

const Profile = styled(Card)`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[500]};
  flex-wrap: wrap;
`;

const ProfileFields = styled.dl`
  flex: 1 1 20rem;
  min-width: 0;
  margin: 0;
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: ${({ theme }) => `${theme.Component.Spacing[150]} ${theme.Component.Spacing[400]}`};
  ${typo("Callout", "regular")}

  > dt {
    color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  }

  > dd {
    margin: 0;
    min-width: 0;
    overflow-wrap: anywhere;
    color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  }
`;

/** 유저 관리: 이름으로 사용자를 찾아 권한을 설정합니다. (관리자 전용) */
function UserManagePage() {
  const { showToast } = useToast();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<User[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [selected, setSelected] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const original = selected ? parsePermission(selected.permission) : [];
  const isDirty = selected !== null && !sameSet(original, permissions);

  // 입력이 멈춘 뒤 검색
  // biome-ignore lint/correctness/useExhaustiveDependencies: 검색어가 바뀔 때만 검색
  useEffect(() => {
    const name = query.trim();
    if (!name) {
      setResults(null);
      return;
    }
    let alive = true;
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const users = await searchUser(name);
        if (alive) setResults(users);
      } catch (e) {
        if (alive) showToast(getErrorMessage(e, "사용자를 검색하지 못했습니다."), "danger");
      } finally {
        if (alive) setIsSearching(false);
      }
    }, 300);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  const select = (user: User) => {
    if (user.id === selected?.id) return;
    if (isDirty && !window.confirm("저장하지 않은 변경사항이 있습니다. 변경사항을 버릴까요?")) {
      return;
    }
    setSelected(user);
    setPermissions(parsePermission(user.permission));
  };

  const toggle = (permission: Permission, on: boolean) =>
    setPermissions((list) => (on ? [...list, permission] : list.filter((p) => p !== permission)));

  const save = async () => {
    if (!selected) return;
    if (
      original.includes("MANAGE_PERMISSION") &&
      !permissions.includes("MANAGE_PERMISSION") &&
      !window.confirm(
        `${selected.name}님의 관리자 권한을 제거합니다. 본인이라면 더 이상 이 페이지를 쓸 수 없습니다. 계속할까요?`,
      )
    ) {
      return;
    }
    setIsSaving(true);
    try {
      // 서버 비트 순서대로 보냄
      const ordered = PERMISSIONS.filter((p) => permissions.includes(p));
      const updated = await setUserPermission(selected.id, ordered);
      const next = { ...selected, permission: String(updated.permission) };
      setSelected(next);
      setPermissions(parsePermission(next.permission));
      setResults((list) => list?.map((u) => (u.id === next.id ? next : u)) ?? list);
      showToast("권한을 저장했습니다.", "info");
    } catch (e) {
      showToast(getErrorMessage(e, "권한을 저장하지 못했습니다."), "danger");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Wrapper>
      <Column>
        <TitleBar>
          <TitleText>
            {selected ? `${selected.name} 사용자 정보` : "사용자를 선택해주세요"}
          </TitleText>
        </TitleBar>
        <FormArea aria-label="권한 편집">
          {selected ? (
            <>
              <Profile>
                <UIAvatar size="Large" src={selected.picture || undefined} alt="" />
                <ProfileFields>
                  <dt>이름</dt>
                  <dd>{selected.name}</dd>
                  <dt>소속</dt>
                  <dd>{affiliation(selected) ?? "정보 없음 (학생이 아니거나 미등록)"}</dd>
                  <dt>이메일</dt>
                  <dd>{selected.email}</dd>
                  <dt>사용자 ID</dt>
                  <dd>{selected.id}</dd>
                </ProfileFields>
              </Profile>
              <Card>
                <CardTitle>권한</CardTitle>
                <CardHint>바뀐 권한은 해당 사용자가 다시 로그인한 뒤 메뉴에 반영됩니다.</CardHint>
                {PERMISSION_ORDER.map((p) => (
                  <PermissionRow key={p}>
                    <div>
                      <CardTitle as="span">{PERMISSION_INFO[p].label}</CardTitle>
                      <CardHint as="span">{PERMISSION_INFO[p].hint}</CardHint>
                    </div>
                    <UIControl
                      kind="Toggle"
                      checked={permissions.includes(p)}
                      onChange={(on) => toggle(p, on)}
                      aria-label={`${PERMISSION_INFO[p].label} 권한`}
                    />
                  </PermissionRow>
                ))}
              </Card>
              <UnsavedChangesBar
                visible={isDirty}
                message={`${selected.name}님의 권한 변경사항이 있습니다!`}
                revertLabel="되돌리기"
                saveLabel="권한 저장"
                saving={isSaving}
                onRevert={() => setPermissions(original)}
                onSave={save}
              />
            </>
          ) : (
            <Placeholder>
              <UIIcon name="group" size={40} />
              오른쪽에서 이름으로 사용자를 찾아 선택하세요.
            </Placeholder>
          )}
        </FormArea>
      </Column>

      <Column>
        <ListArea>
          <UISectionHeader
            size="Small"
            leftIcon="person"
            title="사용자 검색"
            value={results ? `${results.length}명` : undefined}
          />
          <UIInput
            leadingIcon="search"
            placeholder="이름으로 검색"
            aria-label="이름으로 사용자 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClear={() => setQuery("")}
          />
          <List>
            {isSearching ? (
              <Loading />
            ) : results === null ? (
              <EmptyState>이름을 입력하면 사용자를 찾습니다.</EmptyState>
            ) : results.length === 0 ? (
              <EmptyState>일치하는 사용자가 없습니다.</EmptyState>
            ) : (
              results.map((user) => {
                const granted = parsePermission(user.permission);
                const sub = [affiliation(user), user.email].filter(Boolean).join(" · ");
                return (
                  <UserRow
                    key={user.id}
                    role="button"
                    tabIndex={0}
                    aria-current={user.id === selected?.id ? "true" : undefined}
                    $selected={user.id === selected?.id}
                    onClick={() => select(user)}
                    onKeyDown={activateOnKey(() => select(user))}
                  >
                    <UIAvatar size="Medium" src={user.picture || undefined} alt="" />
                    <UserText>
                      <strong>{user.name}</strong>
                      <small title={sub}>{sub}</small>
                    </UserText>
                    {granted.length > 0 ? (
                      <Badges>
                        {PERMISSION_ORDER.filter((p) => granted.includes(p)).map((p) => (
                          <RowBadge key={p} tone={PERMISSION_INFO[p].tone}>
                            {PERMISSION_INFO[p].label}
                          </RowBadge>
                        ))}
                      </Badges>
                    ) : null}
                  </UserRow>
                );
              })
            )}
          </List>
        </ListArea>
      </Column>
    </Wrapper>
  );
}

export default UserManagePage;
