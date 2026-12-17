import type { HTMLAttributes, ReactNode } from "react";
import styled from "styled-components";
import { typo } from "../../../styles/mixins.ts";
import { type IconName, UIIcon } from "../atoms/Icon.tsx";

export type SectionHeaderSize = "Small" | "Medium" | "Large";

const spec = {
  Small: { gap: "0.5rem", icon: 16, font: "Callout", weight: "regular" },
  Medium: { gap: "0.75rem", icon: 16, font: "Headline", weight: "strong" },
  Large: { gap: "0.75rem", icon: 20, font: "Title", weight: "strong" },
} as const;

const Root = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
  min-width: 0;
`;

const TitleWrap = styled.div<{ $size: SectionHeaderSize }>`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: ${({ $size }) => spec[$size].gap};
  color: ${({ theme, $size }) =>
    $size === "Small"
      ? theme.Colors.Content.Standard.Secondary
      : theme.Colors.Content.Standard.Primary};
`;

const Title = styled.h2<{ $size: SectionHeaderSize }>`
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  ${({ $size }) => typo(spec[$size].font, spec[$size].weight)}
`;

const Value = styled.span<{ $size: SectionHeaderSize }>`
  flex-shrink: 0;
  white-space: nowrap;
  text-align: right;
  color: ${({ theme, $size }) =>
    $size === "Small" ? theme.Colors.Content.Standard.Tertiary : theme.Colors.Core.Brand.Primary};
  ${({ $size }) => typo($size === "Small" ? "Footnote" : "Label", "weak")}
`;

export interface UISectionHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  size?: SectionHeaderSize;
  title: ReactNode;
  /** Figma `Left Icon` */
  leftIcon?: IconName;
  /** Figma `Right Icon` */
  rightIcon?: IconName;
  /** Figma `Type=Value` 의 트레일링 텍스트 */
  value?: ReactNode;
  /** Figma `Type=Custom` 의 트레일링 영역 (버튼 등) */
  trailing?: ReactNode;
  titleAs?: "h2" | "h3" | "h4";
}

/**
 * Molecule / Inform/SectionHeader
 * @figma-node 3339:1736
 *
 * Figma 프레임의 좌우 여백(20px)은 레이아웃 책임으로 보고 포함하지 않습니다.
 */
export function UISectionHeader({
  size = "Medium",
  title,
  leftIcon,
  rightIcon,
  value,
  trailing,
  titleAs = "h2",
  ...props
}: UISectionHeaderProps) {
  const iconSize = spec[size].icon;
  return (
    <Root {...props}>
      <TitleWrap $size={size}>
        {leftIcon ? <UIIcon name={leftIcon} size={iconSize} /> : null}
        <Title as={titleAs} $size={size}>
          {title}
        </Title>
        {rightIcon ? <UIIcon name={rightIcon} size={iconSize} /> : null}
      </TitleWrap>
      {value !== undefined && value !== null ? <Value $size={size}>{value}</Value> : null}
      {trailing}
    </Root>
  );
}
