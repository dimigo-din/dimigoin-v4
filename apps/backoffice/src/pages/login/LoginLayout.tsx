import type { ReactNode } from "react";
import styled from "styled-components";
import Logo from "../../assets/icons/dimigoin.svg?react";
import Scenery from "../../assets/imgs/schoolscenery.svg?react";
import { typo } from "../../styles/mixins.ts";

const Wrapper = styled.div`
  height: 100%;
  width: 100%;

  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  background: ${({ theme }) => theme.Colors.Background.Standard.Primary};
`;

const Brand = styled.div`
  width: min(22.5rem, calc(100% - 2rem));
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  z-index: 1;
`;

const Title = styled.h1`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  margin: 0 0 ${({ theme }) => theme.Component.Spacing[400]};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Title", "strong")}

  > svg {
    width: 1.75rem;
    height: 1.75rem;
  }
`;

const SceneryLayer = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: -0.125rem;
  pointer-events: none;

  > svg {
    width: 100%;
    height: auto;
  }
`;

/** 로그인 화면 공통 레이아웃 (로고 + 콘텐츠 + 학교 일러스트) */
export default function LoginLayout({ children }: { children: ReactNode }) {
  return (
    <Wrapper>
      <Brand>
        <Title>
          <Logo aria-hidden="true" />
          디미고인
        </Title>
        {children}
      </Brand>
      <SceneryLayer aria-hidden="true">
        <Scenery />
      </SceneryLayer>
    </Wrapper>
  );
}
