import type { SVGProps } from "react";
import styled from "styled-components";
import { rem } from "../../../styles/units.ts";
import { type IconName, iconPaths } from "./icons.ts";

export type { IconName };

export interface UIIconProps extends Omit<SVGProps<SVGSVGElement>, "name" | "ref"> {
  name: IconName;
  /** 디자인 px 값 (화면 비율에 맞춰 rem 으로 그림). Figma 기준 16 · 20 · 24 · 28 */
  size?: number;
  /** 지정하면 스크린리더에 읽히는 아이콘이 됩니다. 없으면 장식용(aria-hidden). */
  label?: string;
}

const Svg = styled.svg`
  flex-shrink: 0;
  display: block;
`;

/**
 * Foundation / Icon
 * @figma-node 402:308
 *
 * 색상은 `currentColor` 를 따릅니다. 부모의 `color` 로 지정하세요.
 */
export function UIIcon({ name, size = 24, label, style, ...props }: UIIconProps) {
  return (
    <Svg
      style={{ width: rem(size), height: rem(size), ...style }}
      viewBox="0 0 24 24"
      fill="currentColor"
      focusable="false"
      role={label ? "img" : undefined}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      {...props}
    >
      <path d={iconPaths[name]} />
    </Svg>
  );
}
