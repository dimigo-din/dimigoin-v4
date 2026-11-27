/**
 * Factory 94 — Foundation / Color
 *
 * Figma 변수 컬렉션 `Color` (Light | Dark 모드)를 1:1로 미러링합니다.
 * @figma-node 153:222
 *
 * 규칙
 * - 키 이름은 Figma 변수 경로를 그대로 따릅니다. (예: `Components/Fill/Standard/Primary`)
 * - Figma의 오타 `Teritary` 는 코드에서 `Tertiary` 로 표기합니다.
 * - 값을 바꿀 때는 반드시 Figma 변수를 먼저 수정한 뒤 이 파일을 맞춥니다.
 */

type Mode = "Light" | "Dark";
type ByMode<T> = Record<Mode, T>;

const solid = {
  Red: "#ff4035",
  Orange: "#ff9a05",
  Yellow: "#f5c905",
  Green: "#32cc58",
  Blue: "#057fff",
  Indigo: "#5b59de",
  Purple: "#b756e8",
  Pink: "#ff325a",
  Brown: "#a78963",
  Black: "#000000",
  White: "#ffffff",
};

/** Solid/Translucent/* — Light 10% · Dark 20% */
const solidTranslucent: ByMode<Record<Exclude<keyof typeof solid, "Black" | "White">, string>> = {
  Light: {
    Red: "#ff40351a",
    Orange: "#ff9a051a",
    Yellow: "#f5c9051a",
    Green: "#32cc581a",
    Blue: "#057fff1a",
    Indigo: "#5b59de1a",
    Purple: "#b756e81a",
    Pink: "#ff325a1a",
    Brown: "#a789631a",
  },
  Dark: {
    Red: "#ff403533",
    Orange: "#ff9a0533",
    Yellow: "#f5c90533",
    Green: "#32cc5833",
    Blue: "#057fff33",
    Indigo: "#5b59de33",
    Purple: "#b756e833",
    Pink: "#ff325a33",
    Brown: "#a7896333",
  },
};

const backgroundLight = { Primary: solid.White, Secondary: "#f6f6fa", Tertiary: "#ebecf5" };
const backgroundDark = { Primary: solid.Black, Secondary: "#09090a", Tertiary: "#0e0e0f" };

const contentLight = {
  Primary: "#202128",
  Secondary: "#202128b2", // 70%
  Tertiary: "#20212880", // 50%
  Quaternary: "#2021284d", // 30%
};
const contentDark = {
  Primary: "#f4f4f5",
  Secondary: "#f4f4f5b2",
  Tertiary: "#f4f4f580",
  Quaternary: "#f4f4f54d",
};

export const color = {
  Light: {
    Solid: { ...solid, Translucent: solidTranslucent.Light },
    Background: { Standard: backgroundLight, Inverted: backgroundDark },
    Content: {
      Standard: contentLight,
      Inverted: {
        Primary: "#f4f4f5",
        Secondary: "#f4f4f599", // 60%
        Tertiary: "#f4f4f566", // 40%
        Quaternary: "#f4f4f533", // 20%
      },
    },
    Line: { Divider: "#797b8a29", Outline: "#797b8a1f" },
    Components: {
      Fill: {
        Standard: { Primary: "#fefeff", Secondary: "#fafafa", Tertiary: "#f4f4f5" },
        Inverted: { Primary: "#131314", Secondary: "#161617", Tertiary: "#1b1b1d" },
      },
      Interaction: { Hover: "#20212814", Focussed: "#2021281f", Pressed: "#20212829" },
      Translucent: {
        Primary: "#484f8a29",
        Secondary: "#484f8a14",
        Tertiary: "#484f8a0f",
        Interactive: "#fefefff5",
      },
    },
    Core: {
      Brand: { Primary: "#e83c77", Secondary: "#e83c7780", Tertiary: "#e83c771a" },
      Status: {
        Positive: solid.Green,
        Warning: solid.Yellow,
        Negative: solid.Red,
        Translucent: {
          Positive: solidTranslucent.Light.Green,
          Warning: solidTranslucent.Light.Yellow,
          Negative: solidTranslucent.Light.Red,
        },
      },
    },
    Calendar: {
      Exam: solid.Indigo,
      Home: solid.Green,
      Vacation: solid.Blue,
      Event: solid.Yellow,
      Stay: solid.Red,
    },
  },
  Dark: {
    Solid: { ...solid, Translucent: solidTranslucent.Dark },
    Background: { Standard: backgroundDark, Inverted: backgroundLight },
    Content: {
      Standard: contentDark,
      Inverted: {
        Primary: "#202128",
        Secondary: "#20212899",
        Tertiary: "#20212866",
        Quaternary: "#20212833",
      },
    },
    Line: { Divider: "#797b8a52", Outline: "#797b8a3d" },
    Components: {
      Fill: {
        Standard: { Primary: "#131314", Secondary: "#161617", Tertiary: "#1b1b1d" },
        // NOTE: Figma의 Dark `Fill/Inverted/Teritary` 값이 #fefeff 로 되어 있어 그대로 미러링합니다.
        Inverted: { Primary: "#fefeff", Secondary: "#fafafa", Tertiary: "#fefeff" },
      },
      Interaction: { Hover: "#f4f4f514", Focussed: "#f4f4f51f", Pressed: "#f4f4f529" },
      Translucent: {
        Primary: "#74768a3d",
        Secondary: "#74768a2e",
        Tertiary: "#74768a29",
        Interactive: "#fefeff1f",
      },
    },
    Core: {
      Brand: { Primary: "#e83c77", Secondary: "#e83c7780", Tertiary: "#e83c7733" },
      Status: {
        Positive: solid.Green,
        Warning: solid.Yellow,
        Negative: solid.Red,
        Translucent: {
          Positive: solidTranslucent.Dark.Green,
          Warning: solidTranslucent.Dark.Yellow,
          Negative: solidTranslucent.Dark.Red,
        },
      },
    },
    Calendar: {
      Exam: solid.Indigo,
      Home: solid.Green,
      Vacation: solid.Blue,
      Event: solid.Yellow,
      Stay: solid.Red,
    },
  },
} satisfies ByMode<unknown>;

export type ColorTokens = (typeof color)["Light"];
