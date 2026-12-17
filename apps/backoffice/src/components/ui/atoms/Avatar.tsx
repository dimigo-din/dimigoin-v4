import type { HTMLAttributes } from "react";
import styled from "styled-components";
import { UIIcon } from "./Icon.tsx";

export type AvatarKind = "Person" | "Classroom";
export type AvatarSize = "Small" | "Medium" | "Large";

const spec = {
  Small: { box: "1.5rem", icon: 20, radius: "200" },
  Medium: { box: "3rem", icon: 40, radius: "400" },
  Large: { box: "4.5rem", icon: 60, radius: "600" },
} as const;

const Root = styled.span<{ $kind: AvatarKind; $size: AvatarSize }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
  width: ${({ $size }) => spec[$size].box};
  height: ${({ $size }) => spec[$size].box};
  border-radius: ${({ theme, $kind, $size }) =>
    $kind === "Person"
      ? theme.Component.Radius.circle
      : theme.Component.Radius[spec[$size].radius]};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.Colors.Line.Outline};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Secondary};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};

  > img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    object-fit: cover;
  }
`;

export interface UIAvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma `Type` */
  kind?: AvatarKind;
  size?: AvatarSize;
  /** Figma `Fill=Image`. 없으면 `Fill=Icon` 으로 표시합니다. */
  src?: string;
  alt?: string;
}

/**
 * Atom / Avatar
 * @figma-node 596:936
 */
export function UIAvatar({
  kind = "Person",
  size = "Medium",
  src,
  alt = "",
  ...props
}: UIAvatarProps) {
  return (
    <Root $kind={kind} $size={size} {...props}>
      {src ? (
        <img src={src} alt={alt} />
      ) : (
        <UIIcon name={kind === "Person" ? "person_fill" : "school_fill"} size={spec[size].icon} />
      )}
    </Root>
  );
}
