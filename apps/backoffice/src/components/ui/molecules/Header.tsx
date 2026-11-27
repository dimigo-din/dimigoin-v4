import type { HTMLAttributes, ReactNode } from "react";
import styled from "styled-components";
import { typo } from "../../../styles/mixins.ts";

export type HeaderSize = "Large" | "Small";

const Root = styled.header`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[100]};
  min-width: 0;
`;

const Sub = styled.p<{ $size: HeaderSize }>`
  margin: 0;
  color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
  ${({ $size }) => typo($size === "Large" ? "Footnote" : "Caption", "weak")}
`;

const Title = styled.h1<{ $size: HeaderSize }>`
  margin: 0;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${({ $size }) => typo($size === "Large" ? "Headline" : "Body", "strong")}
`;

const Content = styled.p<{ $size: HeaderSize }>`
  margin: 0;
  color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
  ${({ $size }) => typo($size === "Large" ? "Paragraph_Large" : "Paragraph_Small", "weak")}
  word-break: keep-all;
`;

export interface UIHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "content"> {
  size?: HeaderSize;
  /** Figma `Sub Title` */
  subTitle?: ReactNode;
  title: ReactNode;
  content?: ReactNode;
  /** 제목 태그 (기본 h1) */
  titleAs?: "h1" | "h2" | "h3";
}

/**
 * Molecule / Inform/Header
 * @figma-node 3339:1670
 */
export function UIHeader({
  size = "Large",
  subTitle,
  title,
  content,
  titleAs = "h1",
  ...props
}: UIHeaderProps) {
  return (
    <Root {...props}>
      {subTitle ? <Sub $size={size}>{subTitle}</Sub> : null}
      <Title as={titleAs} $size={size}>
        {title}
      </Title>
      {content ? <Content $size={size}>{content}</Content> : null}
    </Root>
  );
}
