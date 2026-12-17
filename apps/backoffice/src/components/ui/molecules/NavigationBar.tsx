import type { ReactNode } from "react";
import styled from "styled-components";
import Logo from "../../../assets/icons/dimigoin.svg?react";
import { interaction, typo } from "../../../styles/mixins.ts";
import { UIIcon } from "../atoms/Icon.tsx";

export type NavigationBarType = "IndexLogo" | "IndexText" | "Page";

const Root = styled.nav`
  width: 100%;
  min-height: 4.125rem;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
`;

const Title = styled.h1`
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  ${typo("Title", "strong")}
`;

const Back = styled.button`
  display: inline-flex;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  ${({ theme }) => interaction("-0.375rem", theme.Component.Radius[300])}
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  margin-left: auto;
`;

const LogoBox = styled.span`
  flex: 1 1 auto;
  display: inline-flex;

  > svg {
    width: 2rem;
    height: 2rem;
  }
`;

export interface UINavigationBarProps {
  type?: NavigationBarType;
  title?: ReactNode;
  /** `type="Page"` 의 뒤로가기 동작 */
  onBack?: () => void;
  /** Figma `Primary Area` · `Secondary Area` (28px 아이콘 버튼 권장) */
  actions?: ReactNode;
  className?: string;
}

/**
 * Molecule / Navigation/NavigationBar
 * @figma-node 3337:1128
 */
export function UINavigationBar({
  type = "IndexText",
  title,
  onBack,
  actions,
  className,
}: UINavigationBarProps) {
  return (
    <Root className={className}>
      {type === "IndexLogo" ? (
        <LogoBox>
          <Logo aria-label="디미고인" />
        </LogoBox>
      ) : null}
      {type === "Page" ? (
        <Back type="button" aria-label="뒤로 가기" onClick={onBack}>
          <UIIcon name="arrow_back_ios" size={20} />
        </Back>
      ) : null}
      {type !== "IndexLogo" ? <Title>{title}</Title> : null}
      {actions ? <Actions>{actions}</Actions> : null}
    </Root>
  );
}
