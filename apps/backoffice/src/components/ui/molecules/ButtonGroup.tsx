import type { ReactNode } from "react";
import styled from "styled-components";
import { typo } from "../../../styles/mixins.ts";
import { UIButton, type UIButtonProps } from "../atoms/Button.tsx";

const Root = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
`;

const Buttons = styled.div<{ $direction: "row" | "column" }>`
  display: flex;
  flex-direction: ${({ $direction }) => $direction};
  gap: ${({ theme }) => theme.Component.Spacing[200]};

  > * {
    flex: 1 1 0;
    min-width: 0;
  }
`;

const Sub = styled.p`
  margin: 0;
  padding: 0.25rem 0.25rem 0;
  text-align: center;
  color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
  ${typo("Footnote", "weak")}
`;

export interface UIButtonGroupProps {
  /**
   * `column` = Figma `Double Horiziontal`(위아래로 쌓임)
   * `row` = Figma `Double Vertical` · `Triple`(나란히)
   */
  direction?: "row" | "column";
  /** Figma `Sub Label` */
  subLabel?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Molecule / Button/ButtonGroup — 보조 동작 버튼 묶음 (Medium · Grayscale · Secondary 버튼 권장)
 * @figma-node 3340:1930
 */
export function UIButtonGroup({
  direction = "row",
  subLabel,
  children,
  className,
}: UIButtonGroupProps) {
  return (
    <Root className={className}>
      <Buttons $direction={direction}>{children}</Buttons>
      {subLabel ? <Sub>{subLabel}</Sub> : null}
    </Root>
  );
}

type ActionSpec = Omit<UIButtonProps, "size" | "tone" | "variant" | "fullWidth"> & {
  label: ReactNode;
};

export interface UIActionButtonProps {
  /** 주 동작 (Large · Accent · Primary) */
  primary: ActionSpec;
  /** 보조 동작 (Large · Accent · Secondary) */
  secondary?: ActionSpec;
  direction?: "row" | "column";
  subLabel?: ReactNode;
  /** 위험한 동작이면 Negative 톤 사용 */
  tone?: "Accent" | "Negative";
  className?: string;
}

/**
 * Molecule / Button/ActionButton — 화면의 핵심 동작 (Large 버튼)
 * @figma-node 3340:1992
 */
export function UIActionButton({
  primary,
  secondary,
  direction = "column",
  subLabel,
  tone = "Accent",
  className,
}: UIActionButtonProps) {
  const { label: primaryLabel, ...primaryProps } = primary;
  return (
    <UIButtonGroup direction={direction} subLabel={subLabel} className={className}>
      <UIButton size="Large" tone={tone} variant="Primary" fullWidth {...primaryProps}>
        {primaryLabel}
      </UIButton>
      {secondary ? (
        <UIButton size="Large" tone={tone} variant="Secondary" fullWidth {...secondary}>
          {secondary.label}
        </UIButton>
      ) : null}
    </UIButtonGroup>
  );
}
