import { createGlobalStyle } from "styled-components";

const AppStyle = createGlobalStyle<{ $colorScheme: "light" | "dark" }>`
  :root {
    color-scheme: ${({ $colorScheme }) => $colorScheme};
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

  html, body {
    margin: 0;
    padding: 0;
    color-scheme: ${({ $colorScheme }) => $colorScheme};
    font-family: ${({ theme }) => theme.FontFamily};
    font-size: 16px;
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
