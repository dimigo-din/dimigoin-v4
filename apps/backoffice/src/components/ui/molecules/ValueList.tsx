import type { HTMLAttributes, ReactNode } from "react";
import styled, { css } from "styled-components";
import { interaction, typo } from "../../../styles/mixins.ts";

export type ValueListDirection = "Horizontal" | "Vertical";
export type ValueListTone = "Outlined" | "Active" | "Disabled";

const Root = styled.div<{
  $tone: ValueListTone;
  $direction: ValueListDirection;
  $clickable: boolean;
}>`
  width: 100%;
  min-width: 0;
  display: flex;
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  padding: 1rem 1.25rem;
  ${({ $direction }) =>
    $direction === "Horizontal"
      ? css`
          align-items: center;
          gap: 0.75rem;
        `
      : css`
          flex-direction: column;
          justify-content: center;
          gap: 0.375rem;
        `}

  ${({ theme, $tone }) => {
    const c = theme.Colors;
    if ($tone === "Active") {
      return css`
        background-color: ${c.Core.Brand.Primary};
        color: ${c.Solid.White};
        --vl-title: ${c.Solid.White};
        --vl-sub: ${c.Solid.White};
        --vl-content: ${c.Solid.White};
      `;
    }
    if ($tone === "Disabled") {
      return css`
        background-color: ${c.Components.Translucent.Tertiary};
        --vl-title: ${c.Content.Standard.Tertiary};
        --vl-sub: ${c.Content.Standard.Quaternary};
        --vl-content: ${c.Content.Standard.Quaternary};
      `;
    }
    return css`
      background-color: ${c.Components.Fill.Standard.Primary};
      box-shadow: inset 0 0 0 1px ${c.Line.Outline};
      --vl-title: ${c.Content.Standard.Primary};
      --vl-sub: ${c.Content.Standard.Tertiary};
      --vl-content: ${c.Content.Standard.Secondary};
    `;
  }}

  ${({ $clickable }) =>
    $clickable &&
    css`
      cursor: pointer;
      ${interaction()}
    `}
`;

const Sub = styled.span<{ $direction: ValueListDirection }>`
  flex-shrink: 0;
  white-space: nowrap;
  color: var(--vl-sub);
  ${({ $direction }) => typo($direction === "Horizontal" ? "Callout" : "Footnote", "weak")}
`;

const Title = styled.span<{ $direction: ValueListDirection }>`
  flex: 1 1 auto;
  min-width: 0;
  color: var(--vl-title);
  ${({ $direction }) => typo($direction === "Horizontal" ? "Body" : "Headline", "strong")}
`;

const Content = styled.span<{ $direction: ValueListDirection; $tone: ValueListTone }>`
  color: var(--vl-content);
  ${({ $direction, $tone }) =>
    $direction === "Horizontal"
      ? css`
          flex-shrink: 0;
          text-align: right;
          white-space: nowrap;
          ${typo("Callout", $tone === "Active" ? "strong" : "regular")}
        `
      : typo("Paragraph_Small", "weak")}
`;

const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
`;

export interface UIValueListProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "content"> {
  /** Figma `Type` (Figma 표기: Horiziontal) */
  direction?: ValueListDirection;
  /** Figma `Theme` */
  tone?: ValueListTone;
  title: ReactNode;
  /** Figma `Sub Title` */
  subTitle?: ReactNode;
  content?: ReactNode;
}

/**
 * Molecule / List/ValueList
 * @figma-node 3340:1802
 *
 * onClick 을 주면 Interaction 오버레이가 적용됩니다.
 */
export function UIValueList({
  direction = "Horizontal",
  tone = "Outlined",
  title,
  subTitle,
  content,
  onClick,
  ...props
}: UIValueListProps) {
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
    <Root
      $tone={tone}
      $direction={direction}
      $clickable={clickable}
      onClick={onClick}
      {...a11y}
      {...props}
    >
      {direction === "Horizontal" ? (
        <>
          {subTitle ? <Sub $direction={direction}>{subTitle}</Sub> : null}
          <Title $direction={direction}>{title}</Title>
          {content !== undefined && content !== null ? (
            <Content $direction={direction} $tone={tone}>
              {content}
            </Content>
          ) : null}
        </>
      ) : (
        <>
          <Head>
            <Title $direction={direction}>{title}</Title>
            {subTitle ? <Sub $direction={direction}>{subTitle}</Sub> : null}
          </Head>
          {content !== undefined && content !== null ? (
            <Content $direction={direction} $tone={tone}>
              {content}
            </Content>
          ) : null}
        </>
      )}
    </Root>
  );
}
