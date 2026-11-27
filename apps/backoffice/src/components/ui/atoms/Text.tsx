import type { HTMLAttributes } from "react";
import styled, { type DefaultTheme } from "styled-components";
import { typo } from "../../../styles/mixins.ts";
import type { FontWeightKey, TypographyKey } from "../../../styles/tokens/index.ts";

export type TextVariant =
  | "display"
  | "title"
  | "headline"
  | "body"
  | "callout"
  | "footnote"
  | "caption"
  | "label"
  | "paragraphLarge"
  | "paragraphSmall";

export type TextColor =
  | "primary"
  | "secondary"
  | "tertiary"
  | "quaternary"
  | "inverted"
  | "accent"
  | "negative"
  | "positive"
  | "inherit";

interface TextProps extends HTMLAttributes<HTMLElement> {
  variant?: TextVariant;
  weight?: FontWeightKey;
  color?: TextColor;
  as?: "span" | "p" | "label" | "strong" | "h1" | "h2" | "h3" | "h4" | "div";
  htmlFor?: string;
}

const variantMap: Record<TextVariant, TypographyKey> = {
  display: "Display",
  title: "Title",
  headline: "Headline",
  body: "Body",
  callout: "Callout",
  footnote: "Footnote",
  caption: "Caption",
  label: "Label",
  paragraphLarge: "Paragraph_Large",
  paragraphSmall: "Paragraph_Small",
};

const colorOf = (theme: DefaultTheme, color: TextColor) => {
  switch (color) {
    case "primary":
      return theme.Colors.Content.Standard.Primary;
    case "secondary":
      return theme.Colors.Content.Standard.Secondary;
    case "tertiary":
      return theme.Colors.Content.Standard.Tertiary;
    case "quaternary":
      return theme.Colors.Content.Standard.Quaternary;
    case "inverted":
      return theme.Colors.Content.Inverted.Primary;
    case "accent":
      return theme.Colors.Core.Brand.Primary;
    case "negative":
      return theme.Colors.Core.Status.Negative;
    case "positive":
      return theme.Colors.Core.Status.Positive;
    default:
      return "inherit";
  }
};

const StyledText = styled.span<{
  $variant: TextVariant;
  $weight: FontWeightKey;
  $color: TextColor;
}>`
  margin: 0;
  color: ${({ theme, $color }) => colorOf(theme, $color)};
  ${({ $variant, $weight }) => typo(variantMap[$variant], $weight)}
`;

/**
 * Foundation / Typography 텍스트.
 * @figma-node 153:261
 *
 * `variant` + `weight` 조합이 Figma 텍스트 스타일 `<Variant>/<Weight>` 에 대응합니다.
 * (예: variant="body" weight="strong" → `Body/Strong`)
 */
export function Text({
  variant = "body",
  weight = "regular",
  color = "primary",
  as = "span",
  ...props
}: TextProps) {
  return <StyledText as={as} $variant={variant} $weight={weight} $color={color} {...props} />;
}
