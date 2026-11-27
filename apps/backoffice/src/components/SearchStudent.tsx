import { useEffect, useState } from "react";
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

  useEffect(() => {
    setIsSuggestOpen(!!nameSearch);
  }, [nameSearch]);

  useEffect(() => {
    if (!nameSearch) {
      setNameResults([]);
      return;
    }
    let alive = true;
    const t = setTimeout(async () => {
      try {
        setNameLoading(true);
        const res = await searchUser(nameSearch);
        if (!alive) return;
        if (res) {
          getPersonalInformation(res.map((r) => r.email)).then((u) => {
            setNameResults(
              res.map((r, i) => {
                return u[i] ? { ...r, ...u[i] } : null;
              }) as (User & PersonalInformation)[],
            );
          });
        } else {
          setNameResults([]);
        }
      } catch (e) {
        console.error(e);
        setNameResults([]);
      } finally {
        setNameLoading(false);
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
        onFocus={() => setIsSuggestOpen(!!nameSearch)}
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
            nameResults
              .slice(0, 12)
              .filter(Boolean)
              .map((u) => (
                <SuggestItem
                  key={u.id}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setNewUser(u);
                    setNameSearch?.(`${u.grade}${u.class}${("0" + u.number).slice(-2)} ${u.name}`);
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
  );
}

export default SearchStudent;
