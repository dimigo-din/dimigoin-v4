import { useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { checkPermission, logout, ping } from "../api/auth.ts";
import Logo from "../assets/icons/dimigoin.svg?react";
import { mobile } from "../styles/media.ts";
import { interaction, typo } from "../styles/mixins.ts";
import { type IconName, UIButton, UIIcon, UIIconButton } from "./ui";

type MenuItemType = { key: string; label: string };

type MenuSection = {
  title: string;
  key: string;
  icon: IconName;
  items: MenuItemType[];
};

const Wrapper = styled.aside<{ $mobileOpen: boolean }>`
  height: 100%;
  width: 100%;
  padding: ${({ theme }) => `${theme.Component.Spacing[700]} ${theme.Component.Spacing[400]}`};

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[500]};

  background-color: ${({ theme }) => theme.Colors.Background.Standard.Primary};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  overflow: hidden;

  ${mobile} {
    position: fixed;
    top: 0;
    left: 0;
    height: 100dvh;
    width: 78dvw;
    max-width: 20rem;
    border-radius: 0;
    transform: translateX(${({ $mobileOpen }) => ($mobileOpen ? "0" : "-100%")});
    transition: transform 220ms ease;
    z-index: 9;
  }
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
`;

const Brand = styled.div`
  padding: 0 ${({ theme }) => theme.Component.Spacing[500]};

  > svg {
    width: 2rem;
    height: 2rem;
  }
`;

const UserBox = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding: ${({ theme }) =>
    `${theme.Component.Spacing[200]} ${theme.Component.Spacing[400]} ${theme.Component.Spacing[400]} ${theme.Component.Spacing[500]}`};
`;

const UserRow = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[50]};

  .role {
    color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
    ${typo("Body", "regular")}
  }

  .name {
    color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
    ${typo("Title", "strong")}
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const CloseButton = styled(UIIconButton)`
  position: absolute;
  top: ${({ theme }) => theme.Component.Spacing[300]};
  right: ${({ theme }) => theme.Component.Spacing[300]};
  display: none;

  ${mobile} {
    display: inline-flex;
  }
`;

const MenuArea = styled.nav`
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[750]};
`;

const MenuSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
`;

const SectionTitle = styled.div<{ $selected: boolean }>`
  display: flex;
  align-items: center;
  /* Figma GNB: 아이콘 32 · 간격 4 · 20px */
  gap: ${({ theme }) => theme.Component.Spacing[100]};
  min-height: 2.5rem;
  padding: 0 ${({ theme }) => theme.Component.Spacing[400]};
  color: ${({ theme, $selected }) =>
    $selected ? theme.Colors.Core.Brand.Primary : theme.Colors.Content.Standard.Tertiary};
  ${({ $selected }) => typo("Headline", $selected ? "strong" : "regular")}
`;

const ItemList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[50]};
`;

const ItemButton = styled.button<{ $selected: boolean }>`
  width: 100%;
  min-height: 2.75rem;
  /* 섹션 제목 글자와 같은 위치에서 시작 (16 + 아이콘 32 + 간격 4) */
  padding: 0 ${({ theme }) => theme.Component.Spacing[400]} 0 3.25rem;
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  text-align: left;
  cursor: pointer;
  color: ${({ theme, $selected }) =>
    $selected ? theme.Colors.Core.Brand.Primary : theme.Colors.Content.Standard.Secondary};
  background-color: ${({ theme, $selected }) =>
    $selected ? theme.Colors.Core.Brand.Tertiary : "transparent"};
  ${({ $selected }) => typo("Headline", $selected ? "strong" : "regular")}
  ${interaction()}
`;

const UtilityArea = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  padding-top: ${({ theme }) => theme.Component.Spacing[400]};
  border-top: 1px solid ${({ theme }) => theme.Colors.Line.Divider};
`;

const Footer = styled.p`
  margin: 0;
  text-align: center;
  color: ${({ theme }) => theme.Colors.Content.Standard.Quaternary};
  ${typo("Caption", "weak")}
`;

function getSections(): MenuSection[] {
  const sections_teacher: MenuSection[] = [
    {
      title: "잔류",
      key: "stay-section",
      icon: "school",
      items: [
        { key: "stay", label: "잔류 관리" },
        { key: "applystay", label: "잔류 신청 관리" },
        { key: "viewstayseat", label: "열람실 좌석" },
        { key: "seatpreset", label: "열람실 좌석 배치 관리" },
      ],
    },
    {
      title: "금요귀가",
      key: "frigo-section",
      icon: "home_work",
      items: [
        { key: "frigo", label: "금요귀가 관리" },
        { key: "applyfrigo", label: "금요귀가 신청 관리" },
      ],
    },
    {
      title: "세탁",
      key: "laundry-section",
      icon: "laundry",
      items: [
        { key: "laundrytimeline", label: "세탁 시간표 관리" },
        { key: "laundrymachine", label: "세탁기 관리" },
        { key: "applylaundry", label: "세탁 신청 관리" },
      ],
    },
    {
      title: "기상곡",
      key: "wakeup-section",
      icon: "artist",
      items: [{ key: "wakeup", label: "기상송 열람 및 관리" }],
    },
    {
      title: "시설 관리",
      key: "facility-section",
      icon: "apartment",
      items: [{ key: "facility", label: "시설 제보 관리" }],
    },
  ];

  const sections_dienen: MenuSection[] = [
    {
      title: "디넌",
      key: "dienen-section",
      icon: "schedule",
      items: [
        { key: "dienen_time", label: "급식 시간 조회" },
        // { key: "dienen_edittime", label: "급식 시간 관리" },
        { key: "dienen_delaytime", label: "급식 시간 미루기" },
      ],
    },
  ];

  /** 관리자 전용 (선생님 권한만으로는 보이지 않음) */
  const sections_admin: MenuSection[] = [
    {
      title: "관리자",
      key: "admin-section",
      icon: "group",
      items: [{ key: "user", label: "유저 관리" }],
    },
  ];

  const hasManagePermission = checkPermission("teacher");
  const hasDienenPermission = checkPermission("dienen");
  const isAdmin = checkPermission("manage_permission");

  const sections: MenuSection[] = [];
  if (hasManagePermission) sections.push(...sections_teacher);
  if (hasDienenPermission) sections.push(...sections_dienen);
  if (isAdmin) sections.push(...sections_admin);
  return sections;
}

export default function SideBar({
  mobileOpen = false,
  onClose,
  onNavigate,
}: {
  mobileOpen?: boolean;
  onClose?: () => void;
  onNavigate?: () => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const pathname = location.pathname;
  const isAuthFree = pathname.startsWith("/login") || pathname.startsWith("/openwakeup");

  const menuList = useMemo(() => getSections(), []);
  const name = window.localStorage.getItem("name");
  const hasManagePermission = checkPermission("teacher");
  const hasDienenPermission = checkPermission("dienen");

  useEffect(() => {
    if (!isAuthFree) {
      ping();
    }
  }, [isAuthFree]);

  useEffect(() => {
    if (!isAuthFree && !name) {
      navigate("/login", { replace: true });
    }
  }, [isAuthFree, name, navigate]);

  if (isAuthFree) return null;

  const teacherRole = hasManagePermission ? "선생님" : hasDienenPermission ? "디넌" : "선생님";

  return (
    <Wrapper $mobileOpen={mobileOpen}>
      <CloseButton
        icon="close"
        tone="Grayscale"
        size="Medium"
        aria-label="사이드바 닫기"
        onClick={() => onClose?.()}
      />

      <Header>
        <Brand>
          <Logo />
        </Brand>
        <UserBox>
          <UserRow>
            <span className="role">{teacherRole}</span>
            <span className="name">{name ?? "-"}</span>
          </UserRow>
          <UIIconButton
            icon="logout"
            tone="Badged"
            aria-label="로그아웃"
            onClick={() => {
              logout();
              navigate("/login");
              onNavigate?.();
            }}
          />
        </UserBox>
      </Header>

      <MenuArea>
        {menuList.map((menu) => {
          const sectionSelected = menu.items.some((item) => pathname.startsWith(`/${item.key}`));

          return (
            <MenuSection key={menu.key}>
              <SectionTitle $selected={sectionSelected}>
                <UIIcon name={menu.icon} size={32} />
                {menu.title}
              </SectionTitle>
              <ItemList>
                {menu.items.map((item) => {
                  const selected = pathname.startsWith(`/${item.key}`);
                  return (
                    <ItemButton
                      key={item.key}
                      type="button"
                      $selected={selected}
                      aria-current={selected ? "page" : undefined}
                      onClick={() => {
                        navigate(`/${item.key}`);
                        onNavigate?.();
                      }}
                    >
                      {item.label}
                    </ItemButton>
                  );
                })}
              </ItemList>
            </MenuSection>
          );
        })}
      </MenuArea>

      <UtilityArea>
        {hasManagePermission ? (
          <UIButton
            size="Medium"
            tone="Grayscale"
            variant={pathname.startsWith("/studentinfo") ? "Primary" : "Secondary"}
            leadingIcon="person_add"
            fullWidth
            onClick={() => {
              navigate("/studentinfo");
              onNavigate?.();
            }}
          >
            학생정보 등록
          </UIButton>
        ) : null}
        <Footer>© 2026 DIMIGOIN Backoffice</Footer>
      </UtilityArea>
    </Wrapper>
  );
}
