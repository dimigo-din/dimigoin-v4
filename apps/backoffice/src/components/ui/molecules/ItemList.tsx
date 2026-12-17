import type { HTMLAttributes, ReactNode } from "react";
import styled, { css } from "styled-components";
import { interaction, typo } from "../../../styles/mixins.ts";

export type ItemListSize = "Large" | "Small";

const Root = styled.div<{ $size: ItemListSize; $clickable: boolean }>`
  width: 100%;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ $size }) => ($size === "Large" ? "1rem" : "0.75rem")};
  padding: 1rem 1rem 1rem 1.25rem;
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};

  ${({ $clickable }) =>
    $clickable &&
    css`
      cursor: pointer;
      ${interaction()}
    `}
`;

const Body = styled.div`
  flex: 1 1 auto;
  min-width: min(10rem, 100%);
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
`;

const Sub = styled.span<{ $size: ItemListSize }>`
  color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
  ${({ $size }) => typo($size === "Large" ? "Label" : "Footnote", "weak")}
`;

const Title = styled.span<{ $size: ItemListSize }>`
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${({ $size }) => typo($size === "Large" ? "Headline" : "Body", "strong")}
`;

const Content = styled.span<{ $size: ItemListSize }>`
  color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
  ${({ $size }) => typo($size === "Large" ? "Paragraph_Large" : "Paragraph_Small", "weak")}
`;

const Slot = styled.div`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
`;

export interface UIItemListProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "content"> {
  size?: ItemListSize;
  title: ReactNode;
  subTitle?: ReactNode;
  content?: ReactNode;
  /** Figma `Leading Area` (Large 28px · Small 24px 아이콘/아바타) */
  leading?: ReactNode;
  /** Figma `Trailing Area` (Large 24px · Small 20px) */
  trailing?: ReactNode;
}

/**
 * Molecule / List/ItemList
 * @figma-node 3340:1868
 */
export function UIItemList({
  size = "Small",
  title,
  subTitle,
  content,
  leading,
  trailing,
  onClick,
  ...props
}: UIItemListProps) {
  const clickable = Boolean(onClick);
  const a11y = clickable
    ? {
        role: "button",
        tabIndex: 0,
        onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.currentTarget.click();
          }
        },
      }
    : {};
  return (
    <Root $size={size} $clickable={clickable} onClick={onClick} {...a11y} {...props}>
      {leading ? <Slot>{leading}</Slot> : null}
      <Body>
        {subTitle ? <Sub $size={size}>{subTitle}</Sub> : null}
        <Title $size={size}>{title}</Title>
        {content ? <Content $size={size}>{content}</Content> : null}
      </Body>
      {trailing ? <Slot>{trailing}</Slot> : null}
    </Root>
  );
}
