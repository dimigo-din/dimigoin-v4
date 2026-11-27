# 디자인 시스템 — backoffice

backoffice 화면을 이루는 디자인 토큰과 공용 UI 컴포넌트를 정리한 문서입니다.

- 컴포넌트 미리보기 (개발 환경 전용): `npm run dev:backoffice` 실행 후 `/uikit`
- 모든 컴포넌트는 `src/components/ui` 한 곳에서 import 합니다.

```tsx
import { Text, UIButton, UISectionHeader } from "../../components/ui";
```

## 목차

1. [디렉터리 구조](#1-디렉터리-구조)
2. [토큰](#2-토큰)
3. [스타일 유틸리티](#3-스타일-유틸리티)
4. [아이콘](#4-아이콘)
5. [컴포넌트](#5-컴포넌트)
6. [레이아웃](#6-레이아웃)
7. [작성 규칙](#7-작성-규칙)

---

## 1. 디렉터리 구조

```
src/
├─ styles/
│  ├─ tokens/
│  │  ├─ color.ts        # 색상 (Light · Dark)
│  │  ├─ typography.ts   # 글꼴 · 크기 · 굵기 · 자간
│  │  ├─ component.ts    # radius · spacing · shadow
│  │  └─ index.ts
│  ├─ theme.ts           # styled-components 테마 (lightTheme · darkTheme)
│  ├─ mixins.ts          # typo() · interaction() · disabledStyle
│  └─ media.ts           # 반응형 브레이크포인트
├─ components/ui/
│  ├─ atoms/             # 가장 작은 단위 컴포넌트
│  ├─ molecules/         # atom 을 조합한 컴포넌트
│  └─ index.ts           # 공개 export
└─ layouts/
   ├─ PrimaryLayout.tsx  # 사이드바 + 본문 (로그인 등은 전체 화면)
   ├─ PageLayout.tsx     # 단일 컬럼 페이지용 공통 블록
   └─ MainLayout.tsx     # 2단 레이아웃 블록
```

---

## 2. 토큰

토큰 값은 `src/styles/tokens` 에만 정의하고, 컴포넌트에서는 테마(`theme`)를 통해 읽습니다. 색상·크기 리터럴을 컴포넌트에 직접 쓰지 않습니다.

| 파일 | 테마 접근 | 내용 |
|---|---|---|
| `color.ts` | `theme.Colors.*` | 색상 (Light · Dark 두 벌) |
| `typography.ts` | `theme.Font.*`, `theme.FontFamily` | 글꼴 크기 · 줄높이 · 자간 · 굵기 |
| `component.ts` | `theme.Component.Radius` · `Spacing` · `Shadow` | 모서리 · 간격 · 그림자 |

### 2.1 색상

| 그룹 | 키 | 용도 |
|---|---|---|
| `Solid` | `Red` `Orange` `Yellow` `Green` `Blue` `Indigo` `Purple` `Pink` `Brown` `Black` `White` | 원색. `Solid.Translucent.*` 는 반투명(Light 10% · Dark 20%) |
| `Background` | `Standard` · `Inverted` × `Primary` `Secondary` `Tertiary` | 화면 · 영역 배경 |
| `Content` | `Standard` · `Inverted` × `Primary` `Secondary` `Tertiary` `Quaternary` | 글자 · 아이콘 (100 · 70 · 50 · 30%) |
| `Line` | `Divider` · `Outline` | 구분선 · 테두리 |
| `Components.Fill` | `Standard` · `Inverted` × `Primary` `Secondary` `Tertiary` | 입력창 · 카드 등 컴포넌트 표면 |
| `Components.Translucent` | `Primary` `Secondary` `Tertiary` `Interactive` | 반투명 컴포넌트 배경 |
| `Components.Interaction` | `Hover` `Focussed` `Pressed` | 상태 오버레이 (8 · 12 · 16%) |
| `Core.Brand` | `Primary` `Secondary` `Tertiary` | 브랜드 색 (100 · 50 · 10%, Dark 20%) |
| `Core.Status` | `Positive` `Warning` `Negative` (+ `Translucent.*`) | 성공 · 경고 · 오류 |
| `Calendar` | `Exam` `Home` `Vacation` `Event` `Stay` | 일정 종류 색 |

다크 모드는 OS 설정(`prefers-color-scheme`)을 따릅니다. (`App.tsx`)

### 2.2 타이포그래피

- 글꼴: **SUIT Variable** (`index.html` 에서 CDN 로드)
- 굵기: `weak` 400 · `regular` 500 · `strong` 700

| 스타일 | 크기 / 줄높이 | 자간 |
|---|---|---|
| `Display` | 48 / 70 | -3% |
| `Title` | 24 / 34 | -2% |
| `Headline` | 20 / 28 | -2% |
| `Body` | 16 / 24 | -2% |
| `Callout` | 14 / 20 | -2% |
| `Label` | 14 / 22 | -2% |
| `Footnote` | 12 / 18 | -2% |
| `Caption` | 10 / 14 | -2% |
| `Paragraph_Large` | 16 / 28.8 | -3% |
| `Paragraph_Small` | 14 / 24 | -3% |

### 2.3 Radius · Spacing · Shadow

| Radius | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | circle |
|---|---|---|---|---|---|---|---|---|---|
| px | 4 | 6 | 8 | 12 | 14 | 16 | 20 | 24 | 1000 |

| Spacing | 50 | 100 | 150 | 200 | 300 | 400 | 500 | 550 | 600 | 700 | 750 | 800 | 850 | 900 | 950 | 1000 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| px | 2 | 4 | 6 | 8 | 12 | 16 | 20 | 24 | 28 | 32 | 36 | 40 | 48 | 64 | 72 | 80 |

| Shadow | 값 |
|---|---|
| `floating` | `0 4px 24px rgba(32, 33, 40, 0.06)` (토스트 등 떠 있는 요소) |

---

## 3. 스타일 유틸리티

`src/styles/mixins.ts`

| 함수 | 설명 |
|---|---|
| `typo(variant, weight?)` | 글꼴 크기 · 줄높이 · 자간 · 굵기를 한 번에 적용 |
| `interaction(inset?, radius?)` | hover · focus-visible · active 상태 오버레이 |
| `disabledStyle` | 비활성 시 opacity 30% · `not-allowed` 커서 |

```ts
const Title = styled.h2`
  ${typo("Headline", "strong")}
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
`;

const Row = styled.button`
  ${interaction()}
  ${disabledStyle}
`;
```

---

## 4. 아이콘

- `<UIIcon name="search" size={20} />` — 24×24 기준 path, 색은 `currentColor` 를 따릅니다.
- 아이콘 목록은 `src/components/ui/atoms/icons.ts` 에 있고, `/uikit` 하단에서 전체를 볼 수 있습니다.
- `label` 을 주면 스크린리더가 읽는 아이콘이 되고, 없으면 장식용(`aria-hidden`)입니다.
- **추가 방법**: 24×24 viewBox 의 단일 path 데이터를 `icons.ts` 에 이름순으로 추가합니다. 이름은 `snake_case`, 채워진 버전은 `_fill` 접미사를 붙입니다.

---

## 5. 컴포넌트

### 5.1 공통 Prop 규칙

HTML 속성(`type`, `style`)이나 styled-components 의 `theme` 과 겹치지 않도록 다음 이름을 씁니다. 값은 대문자로 시작하는 문자열(`"Large"`, `"Accent"` 등)입니다.

| 의미 | Prop | 값 예시 |
|---|---|---|
| 크기 | `size` | `"Large"` `"Medium"` `"Small"` |
| 색 계열 | `tone` | `"Grayscale"` `"Accent"` `"Negative"` … |
| 채움 정도 | `variant` | `"Primary"` (채움) · `"Secondary"` (연한 배경) |
| 형태 · 종류 | `shape` (Badge) · `kind` (Control, Avatar) · `direction` (ValueList) · `type` (NavigationBar) | |
| 선택 상태 | `checked` (Control) · `selected` (Chip) · `active` (Option, Segment) | `boolean` |
| 앞 · 뒤 아이콘 | `leadingIcon` · `trailingIcon` (아이콘 이름) / `leadingArea` · `trailingArea` (임의 노드) | |

```tsx
<UIButton size="Medium" tone="Grayscale" variant="Secondary" leadingIcon="close">
  취소
</UIButton>
```

### 5.2 Atoms (`components/ui/atoms`)

| 컴포넌트 | 설명 | 주요 Prop |
|---|---|---|
| `Text` | 타이포그래피 텍스트 | `variant` `weight` `color` `as` |
| `UIIcon` | 아이콘 | `name` `size` `label` |
| `UIDivider` | 구분선 | `size` (Large 8 · Medium 4 · Small 1px) `vertical` |
| `UIButton` | 버튼 | `size` `tone` (Grayscale · Accent · Negative) `variant` `fullWidth` 아이콘 |
| `UITextButton` | 배경 없는 텍스트 버튼 | `size` `tone` 아이콘 |
| `UIIconButton` | 아이콘 버튼 | `icon` `aria-label` `size` (Large · Medium) `tone` (Outline · Grayscale · Accent · Solid · Badged · BadgedText) `badge` |
| `UIBadge` | 상태 · 분류 배지 | `shape` (Normal · Circular · CircularText) `size` `tone` (Grayscale · Accent · Negative · Solid · Positive · Warning) |
| `UIChip` | 선택형 칩 | `tone` (Outlined · Grayscale · Accent · Solid) `selected` 아이콘 |
| `UIControl` | 체크 · 라디오 · 토글 등 | `kind` (Heart · Star · Toggle · Check · CheckFill · Radio) `checked` `onChange` |
| `UIInput` | 텍스트 입력 | `leadingIcon` `onClear` `error` `trailingArea` |
| `UISelect` | 선택 입력 (네이티브 select) | `options` `placeholder` `error` |
| `UITextArea` | 여러 줄 입력 | `error` |
| `UIAvatar` | 프로필 · 학급 이미지 | `kind` (Person · Classroom) `size` `src` |
| `UIOption` | 큰 선택 카드 | `active` `label` `subLabel` |
| `UISegment` | SegmentedControl 의 한 칸 | `active` `leadingIcon` |

- `UIIconButton tone="Badged"` 는 `badge` 가 없으면 배경 없는 아이콘 버튼으로 쓸 수 있습니다. (닫기 · 로그아웃 등)
- 아이콘만 있는 버튼은 `aria-label` 이 필수입니다.

### 5.3 Molecules (`components/ui/molecules`)

| 컴포넌트 | 설명 | 주요 Prop |
|---|---|---|
| `UIHeader` | 페이지 · 카드 제목 블록 | `size` (Large · Small) `title` `subTitle` `content` |
| `UISectionHeader` | 섹션 제목 줄 | `size` (Small · Medium · Large) `title` `leftIcon` `value` `trailing` |
| `UINavigationBar` | 상단 내비게이션 | `type` (IndexLogo · IndexText · Page) `title` `onBack` `actions` |
| `UISegmentedControl` | 한 줄 탭형 단일 선택 | `items` `value` `onChange` `fullWidth` |
| `UIChipGroup` | 칩 단일 선택 그룹 (균등 그리드) | `items` `value` `onChange` `tone` `columns` |
| `UIOptionPicker` | Option 카드 단일 선택 그리드 | `items` `value` `onChange` `columns` |
| `UIField` | 제목 + 입력 + 보조 문구 레이아웃 | `title` `subLabel` `errorMessage` |
| `UIInputField` · `UISelectField` · `UITextAreaField` | `UIField` + 각 입력 | 입력 Prop + `title` `subLabel` `errorMessage` |
| `UIValueList` | 값 표시 행 (클릭 가능) | `direction` (Horizontal · Vertical) `tone` (Outlined · Active · Disabled) `title` `subTitle` `content` |
| `UIItemList` | 목록 행 | `size` `title` `subTitle` `content` `leading` `trailing` |
| `UIButtonGroup` | 버튼 묶음 | `direction` (row · column) `subLabel` |
| `UIActionButton` | 화면의 핵심 동작 (Large 버튼) | `primary` `secondary` `tone` `subLabel` |
| `UIToast` | 알림 표시 | `icon` `tone` |

#### 선택 컴포넌트 고르기

| 상황 | 컴포넌트 |
|---|---|
| 짧은 레이블 2~4개, 한 줄로 충분 | `UISegmentedControl` |
| 개수가 붙은 필터처럼 레이블이 길거나 패널이 좁음 | `UIChipGroup` (좁으면 자동으로 2줄) |
| 레이블 + 보조 설명이 있는 큰 선택지 | `UIOptionPicker` / `UIOption` |
| 항목이 많거나 동적 | `UISelect` |

#### 토스트 띄우기

`UIToast` 는 표시용이고, 화면에서는 `useToast()` 로 띄웁니다.

```tsx
const { showToast } = useToast();
showToast("저장되었습니다.", "info"); // "info" | "warning" | "danger"
```

---

## 6. 레이아웃

| export | 위치 | 용도 |
|---|---|---|
| `PageContainer` | `layouts/PageLayout.tsx` | 단일 컬럼 페이지 바깥 여백 + 스크롤 |
| `Panel` | `layouts/PageLayout.tsx` | 회색 카드 영역 |
| `Toolbar` | `layouts/PageLayout.tsx` | 필터 · 버튼 가로 정렬 |
| `EmptyState` | `layouts/PageLayout.tsx` | 빈 목록 · 로딩 안내 |
| `Wrapper` · `Section` · `FitContainer` · `FillContainer` · `Segment` | `layouts/MainLayout.tsx` | 2단 레이아웃 블록 · 상태 표시 |

컴포넌트 자체에는 바깥 여백을 넣지 않습니다. 여백은 위 레이아웃 블록이 담당하고, 컴포넌트 너비는 부모를 따릅니다(`width: 100%`).

---

## 7. 작성 규칙

1. **토큰만 사용**: 색상 · 크기 · 간격은 `theme` 에서 읽습니다. 새 값이 필요하면 `styles/tokens` 에 먼저 추가합니다.
2. **글꼴은 `typo()`**: `font-size` · `font-weight` 를 따로 쓰지 않습니다.
3. **상호작용은 `interaction()`**: 클릭 가능한 요소의 hover · focus · pressed 표현을 통일합니다.
4. **공용 컴포넌트 우선**: 페이지에서 버튼 · 입력 · 배지를 새로 만들지 않고 `components/ui` 를 씁니다. 부족하면 컴포넌트에 Prop 을 추가합니다.
5. **접근성**: 아이콘만 있는 버튼은 `aria-label`, 선택형은 `aria-checked` / `aria-selected` 를 유지합니다.
6. **새 컴포넌트**: 단일 요소는 `atoms/`, 조합은 `molecules/` 에 만들고 `components/ui/index.ts` 에 export 한 뒤 `/uikit` 에 예시를 추가합니다.
