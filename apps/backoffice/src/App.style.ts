import { createGlobalStyle } from "styled-components";
import { mobile } from "./styles/media.ts";
import { BASE_FONT_SIZE, DESIGN_WIDTH, MAX_SCALE, MIN_SCALE } from "./styles/units.ts";

const AppStyle = createGlobalStyle<{ $colorScheme: "light" | "dark" }>`
  :root {
    color-scheme: ${({ $colorScheme }) => $colorScheme};
  }

  /* 화면 폭에 비례하는 기준 크기: 1920px 에서 16px, ${MIN_SCALE}배 ~ ${MAX_SCALE}배 (styles/units.ts) */
  html {
    font-size: clamp(
      ${BASE_FONT_SIZE * MIN_SCALE}px,
      100vw * ${BASE_FONT_SIZE / DESIGN_WIDTH},
      ${BASE_FONT_SIZE * MAX_SCALE}px
    );

    /* 휴대폰은 확대 · 축소하지 않음 */
    ${mobile} {
      font-size: ${BASE_FONT_SIZE}px;
    }
  }

  *, *::before, *::after {
    box-sizing: border-box;
    list-style: none;
    margin: 0;
    padding: 0;

    -webkit-touch-callout: none;
    -webkit-user-select: none;
    -khtml-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    user-select: none;

    -webkit-tap-highlight-color: transparent;

    text-decoration: none;
  }

  body {
    font-size: 1rem;
  }

  html, body {
    margin: 0;
    padding: 0;
    color-scheme: ${({ $colorScheme }) => $colorScheme};
    font-family: ${({ theme }) => theme.FontFamily};
    color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
    -webkit-font-smoothing: antialiased;
  }

  input, textarea, select, button {
    font-family: inherit;
  }

  input, textarea {
    -webkit-user-select: text;
    user-select: text;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  img, svg {
    display: block;
    max-width: 100%;
  }

  button {
    font-family: inherit;
    cursor: pointer;
    border: none;
    background: none;
  }

  * {
    scrollbar-color: ${({ theme }) => theme.Colors.Content.Standard.Quaternary} transparent;
  }
`;

export default AppStyle;
