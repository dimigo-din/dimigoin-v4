import styled from "styled-components";
import { mobile } from "../styles/media.ts";

/**
 * 단일 컬럼 관리자 페이지의 공통 레이아웃.
 * Figma Molecule 의 바깥 여백(Header 20px 등)은 이 레이아웃이 담당합니다.
 */
export const PageContainer = styled.div`
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[400]};
  padding: ${({ theme }) => theme.Component.Spacing[550]};

  ${mobile} {
    padding: ${({ theme }) => theme.Component.Spacing[300]};
  }
`;

/** 회색 카드 영역 (Background/Standard/Secondary) */
export const Panel = styled.section<{ $maxWidth?: string }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[400]};
  padding: ${({ theme }) => theme.Component.Spacing[500]};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  max-width: ${({ $maxWidth }) => $maxWidth ?? "none"};
  min-width: 0;

  ${mobile} {
    padding: ${({ theme }) => theme.Component.Spacing[400]};
  }
`;

/** 가로 정렬 툴바 (필터 · 버튼 등) */
export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: ${({ theme }) => theme.Component.Spacing[300]};

  ${mobile} {
    flex-direction: column;
    align-items: stretch;
  }
`;

/** 빈 상태 / 로딩 안내 */
export const EmptyState = styled.div`
  min-height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  font-size: ${({ theme }) => theme.Font.Callout.size};
  line-height: ${({ theme }) => theme.Font.Callout.lineHeight};
  text-align: center;
`;
