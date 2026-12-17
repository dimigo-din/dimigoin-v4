import type { ReactNode } from "react";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import styled from "styled-components";
import SideBar from "../components/SideBar.tsx";
import { UIIconButton } from "../components/ui";
import { ToastProvider } from "../providers/ToastProvider.tsx";
import { mobile } from "../styles/media.ts";
import { typo } from "../styles/mixins.ts";

const Wrapper = styled.div`
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[550]};
  padding: ${({ theme }) => theme.Component.Spacing[550]};

  background-color: ${({ theme }) => theme.Colors.Background.Standard.Tertiary};

  ${mobile} {
    padding: 0;
    gap: 0;
    justify-content: flex-start;
    align-items: stretch;
  }
`;

const ContentWrapper = styled.div`
  height: 100%;
  flex: 1;
  min-width: 0;

  background-color: ${({ theme }) => theme.Colors.Background.Standard.Primary};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};

  overflow: hidden;
  display: flex;
  flex-direction: column;

  ${mobile} {
    width: 100dvw;
    height: 100dvh;
    border-radius: 0;
  }
`;

const MainContent = styled.main`
  flex: 1;
  min-height: 0;
  overflow: auto;
`;

const TopBar = styled.div`
  display: none;
  ${mobile} {
    display: flex;
    position: relative;
    align-items: center;
    height: 3.5rem;
    padding: 0 1rem;
    border-bottom: 1px solid ${({ theme }) => theme.Colors.Line.Outline};
    background: ${({ theme }) => theme.Colors.Background.Standard.Primary};
  }
`;

const HamburgerButton = styled(UIIconButton)`
  display: none;
  ${mobile} {
    display: inline-flex;
    z-index: 1;
  }
`;

const TopBarTitle = styled.span`
  display: none;
  ${mobile} {
    display: block;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
    ${typo("Body", "strong")}
    pointer-events: none;
  }
`;

const RightSpacer = styled.span`
  display: none;
  ${mobile} {
    display: inline-flex;
    width: 2.25rem;
    height: 2.25rem;
    z-index: 1;
  }
`;

const SideBarHost = styled.div`
  height: 100%;
  width: 21.3125rem;
  flex: 0 0 21.3125rem;

  ${mobile} {
    width: auto;
    flex: 0 0 auto;
  }
`;

const Backdrop = styled.div<{ $visible: boolean }>`
  display: none;
  ${mobile} {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.35);
    opacity: ${({ $visible }) => ($visible ? 1 : 0)};
    pointer-events: ${({ $visible }) => ($visible ? "auto" : "none")};
    transition: opacity 200ms ease;
    z-index: 8;
  }
`;

/** 사이드바 없이 화면 전체를 쓰는 화면 (로그인 · 기상송 열기) */
const FullScreen = styled.div`
  position: fixed;
  inset: 0;
  overflow: auto;
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Primary};
`;

const isAuthFreePath = (pathname: string) =>
  pathname.startsWith("/login") || pathname.startsWith("/openwakeup");

function PrimaryLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  if (isAuthFreePath(pathname)) {
    return (
      <ToastProvider>
        <FullScreen>{children}</FullScreen>
      </ToastProvider>
    );
  }

  return (
    <Wrapper>
      <ToastProvider>
        <SideBarHost>
          <SideBar
            mobileOpen={mobileOpen}
            onClose={() => setMobileOpen(false)}
            onNavigate={() => setMobileOpen(false)}
          />
        </SideBarHost>

        <Backdrop $visible={mobileOpen} onClick={() => setMobileOpen(false)} />

        <ContentWrapper>
          <TopBar>
            <HamburgerButton
              icon="format_align_justify"
              tone="Grayscale"
              aria-label="메뉴 열기"
              onClick={() => setMobileOpen(true)}
            />
            <TopBarTitle>디미고인</TopBarTitle>
            <RightSpacer aria-hidden="true" />
          </TopBar>
          <MainContent>{children}</MainContent>
        </ContentWrapper>
      </ToastProvider>
    </Wrapper>
  );
}

export default PrimaryLayout;
