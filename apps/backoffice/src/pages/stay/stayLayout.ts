import styled from "styled-components";
import { UIBadge, UIButton, UIInput, UISelect } from "../../components/ui";
import { mobile } from "../../styles/media.ts";
import { interaction, typo } from "../../styles/mixins.ts";

/** 잔류 관리 화면 공통 스타일 (편집기 · 목록) */

export const Area = styled.section`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[400]};
  padding: ${({ theme }) => theme.Component.Spacing[500]};
  border-radius: ${({ theme }) => theme.Component.Radius[600]};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};

  ${mobile} {
    padding: ${({ theme }) => theme.Component.Spacing[400]};
  }
`;

export const TitleBar = styled(Area)`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) => `${theme.Component.Spacing[400]} ${theme.Component.Spacing[500]}`};

  ${mobile} {
    padding: ${({ theme }) => theme.Component.Spacing[400]};
  }
`;

export const TitleText = styled.h2`
  margin: 0;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Body", "strong")}
`;

export const FormArea = styled(Area)`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: 0;

  @media (max-width: 1100px) {
    overflow: visible;
  }
`;

export const Card = styled.div`
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) => theme.Component.Spacing[500]};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};

  ${mobile} {
    padding: ${({ theme }) => theme.Component.Spacing[400]};
  }
`;

export const CardRow = styled(Card)`
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;

  > h3,
  > label {
    flex: 1 1 auto;
  }
`;

export const CardTitle = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Body", "strong")}
`;

export const CardHint = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  ${typo("Callout", "weak")}
`;

export const RangeRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  flex-wrap: wrap;
`;

export const RangeLabel = styled.span`
  flex-shrink: 0;
  color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
  ${typo("Body", "regular")}
`;

/** 학년별 행. 행 사이에 얇은 구분선 */
export const GradeRow = styled(RangeRow)`
  & + & {
    padding-top: ${({ theme }) => theme.Component.Spacing[300]};
    border-top: 1px solid ${({ theme }) => theme.Colors.Line.Divider};
  }
`;

export const GradeLabel = styled(RangeLabel)`
  width: 2.5rem;
  text-align: right;
`;

/** 요일 선택 옵션 (월~일 순, 값은 일요일=0) */
export const DAY_OPTIONS = ["1", "2", "3", "4", "5", "6", "0"].map((d) => ({
  label: `${"일월화수목금토"[Number(d)]}요일`,
  value: d,
}));

export const HOUR_OPTIONS = Array.from({ length: 24 }, (_, h) => ({
  label: `${String(h).padStart(2, "0")}:00`,
  value: String(h),
}));

/** 요일 + 시각 + "부터/까지" 를 한 묶음으로 (줄바꿈 시 함께 이동) */
export const DayTime = styled.span`
  display: inline-flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: ${({ theme }) => theme.Component.Spacing[200]};

  ${mobile} {
    flex: 1 1 100%;
    min-width: 0;
  }
`;

export const DaySelect = styled(UISelect)`
  width: 8.125rem;

  ${mobile} {
    flex: 1 1 0;
    width: auto;
    min-width: 0;
  }
`;

export const HourSelect = styled(UISelect)`
  width: 7.5rem;

  ${mobile} {
    flex: 1 1 0;
    width: auto;
    min-width: 0;
  }
`;

export const NameInput = styled(UIInput)`
  flex: 0 1 20rem;
`;

export const PresetSelect = styled(UISelect)`
  flex: 0 1 20rem;
`;

export const ListArea = styled(Area)`
  flex: 1 1 0;
  min-height: 15rem;
`;

export const ListHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
`;

export const List = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
`;

export const ListRow = styled.div<{ $selected: boolean }>`
  flex-shrink: 0;
  min-height: 3.25rem;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding: ${({ theme }) =>
    `${theme.Component.Spacing[200]} ${theme.Component.Spacing[300]} ${theme.Component.Spacing[200]} ${theme.Component.Spacing[500]}`};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  cursor: pointer;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  box-shadow: inset 0 0 0 ${({ $selected }) => ($selected ? "0.125rem" : "0px")}
    ${({ theme }) => theme.Colors.Core.Brand.Primary};
  ${interaction()}

  > span:first-child {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    ${typo("Body", "regular")}
  }
`;

/** Enter · Space 로 행을 선택할 수 있게 하는 키보드 핸들러 */
export const activateOnKey = (action: () => void) => (e: React.KeyboardEvent<HTMLElement>) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    action();
  }
};

/**
 * 목록 줄 · 제목 바 안의 상태 표시. Figma 화면은 Body/Strong(16px) 버튼 모양 칩을 씁니다.
 * (Badge atom 의 Large 는 12px 이라 화면 디자인보다 작음)
 */
export const RowBadge = styled(UIBadge)`
  min-width: 5rem;
  min-height: 2.5rem;
  padding: ${({ theme }) => `${theme.Component.Spacing[200]} ${theme.Component.Spacing[300]}`};
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  ${typo("Body", "strong")}
`;

/** 목록 줄 안의 버튼 (삭제 등). Figma 화면: 높이 40 · Body/Strong */
export const RowButton = styled(UIButton)`
  min-width: 5rem;
  height: 2.5rem;
  padding: ${({ theme }) => `${theme.Component.Spacing[200]} ${theme.Component.Spacing[300]}`};
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  ${typo("Body", "strong")}
`;
