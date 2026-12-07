import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { getPersonalInformation, type PersonalInformation } from "../api/auth.ts";
import { searchUser, type User } from "../api/user.ts";
import { interaction, typo } from "../styles/mixins.ts";
import { UIInput } from "./ui";

const InputWrapper = styled.div`
  position: relative;
  width: 100%;
`;

/** 학생 검색 자동완성 목록 (다른 페이지에서도 재사용) */
export const SuggestBox = styled.div`
  position: absolute;
  top: calc(100% + ${({ theme }) => theme.Component.Spacing[150]});
  left: 0;
  right: 0;
  max-width: 80dvw;
  max-height: 30dvh;
  overflow-y: auto;
  padding: ${({ theme }) => theme.Component.Spacing[100]};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  border: 1px solid ${({ theme }) => theme.Colors.Line.Outline};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  box-shadow: ${({ theme }) => theme.Component.Shadow.floating};
  z-index: 20;
`;

export const SuggestItem = styled.div`
  width: 100%;
  padding: ${({ theme }) => `${theme.Component.Spacing[200]} ${theme.Component.Spacing[300]}`};
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  cursor: pointer;
  ${typo("Body", "regular")}
  ${interaction()}

  .meta {
    color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
    ${typo("Footnote", "weak")}
  }
`;

interface SearchStudentProps {
  setNewUser: (user: User) => void;
  nameResults: (User & PersonalInformation)[];
  setNameResults: (users: (User & PersonalInformation)[]) => void;
  nameLoading: boolean;
  setNameLoading: (loading: boolean) => void;
  nameSearch?: string;
  setNameSearch?: (name: string) => void;
}

const pad2 = (n: number | null | undefined) => String(n ?? "").padStart(2, "0");

/** "1101 홍길동". 학번을 모르면 이름만 */
export const studentLabel = (u: Partial<User & PersonalInformation>) =>
  u.grade && u.class && u.number
    ? `${u.grade}${u.class}${pad2(u.number)} ${u.name}`
    : (u.name ?? "");

/** 학번을 모를 때 보조 정보 (학년 · 반) */
const studentMeta = (u: Partial<User & PersonalInformation>) => {
  if (u.grade && u.class && u.number) return "";
  const parts = [u.grade ? `${u.grade}학년` : "", u.class ? `${u.class}반` : ""];
  return parts.filter(Boolean).join(" · ");
};

function SearchStudent({
  setNewUser,
  nameResults,
  setNameResults,
  nameLoading,
  setNameLoading,
  nameSearch,
  setNameSearch,
}: SearchStudentProps) {
  const [isSuggestOpen, setIsSuggestOpen] = useState(false);
  /** 목록에서 고른 뒤 입력칸에 채운 글자. 이 글자로는 다시 검색하지 않음 */
  const pickedLabel = useRef<string | null>(null);

  useEffect(() => {
    setIsSuggestOpen(!!nameSearch && nameSearch !== pickedLabel.current);
  }, [nameSearch]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: 검색어가 바뀔 때만 검색
  useEffect(() => {
    if (!nameSearch || nameSearch === pickedLabel.current) {
      if (!nameSearch) setNameResults([]);
      return;
    }
    pickedLabel.current = null;
    let alive = true;
    const t = setTimeout(async () => {
      setNameLoading(true);
      try {
        const res = (await searchUser(nameSearch)) ?? [];
        // 이 브라우저에 저장된 개인정보(학번 등)가 있으면 합치고, 없어도 검색 결과는 그대로 보여줌
        const personals = await getPersonalInformation(res.map((r) => r.email));
        if (!alive) return;
        setNameResults(
          res.map((r, i) => ({ ...r, ...(personals[i] ?? {}) }) as User & PersonalInformation),
        );
      } catch (e) {
        console.error(e);
        if (alive) setNameResults([]);
      } finally {
        if (alive) setNameLoading(false);
      }
    }, 180);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [nameSearch]);

  return (
    <InputWrapper>
      <UIInput
        type="search"
        leadingIcon="search"
        placeholder="학생 이름을 입력해주세요."
        aria-label="학생 검색"
        onFocus={() => setIsSuggestOpen(!!nameSearch && nameSearch !== pickedLabel.current)}
        onBlur={() => setTimeout(() => setIsSuggestOpen(false), 120)}
        onChange={(e) => setNameSearch?.(e.target.value)}
        onClear={() => setNameSearch?.("")}
        value={nameSearch ?? ""}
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
            nameResults.slice(0, 12).map((u) => {
              const meta = studentMeta(u);
              return (
                <SuggestItem
                  key={u.id}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    const label = studentLabel(u);
                    pickedLabel.current = label;
                    setNewUser(u);
                    setNameSearch?.(label);
                    setIsSuggestOpen(false);
                  }}
                >
                  <span>{studentLabel(u)}</span>
                  {meta ? <span className="meta">{meta}</span> : null}
                </SuggestItem>
              );
            })}
          {!nameLoading && nameResults.length === 0 && nameSearch && (
            <SuggestItem key="empty" onMouseDown={(e) => e.preventDefault()}>
              <span>검색 결과가 없습니다</span>
              <span className="meta">다른 키워드를 입력해 보세요</span>
            </SuggestItem>
          )}
        </SuggestBox>
      )}
    </InputWrapper>
  );
}

export default SearchStudent;
