import styled, { css } from "styled-components";
import { typo } from "../styles/mixins.ts";

export const Wrapper = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.Component.Spacing[550]};

  padding: ${({ theme }) => theme.Component.Spacing[550]};

  height: 100%;

  overflow-y: auto;
`;

export const Section = styled.div<{ $width: string }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[550]};

  width: ${({ $width }) => $width};
  min-width: 0;
  height: 100%;
  overflow-y: auto;

  @media (max-width: 900px) {
    width: 100%;
    height: auto;
    min-height: 21.25rem;
  }
`;

const fitContainerBackgroundColors = {
  Primary: css`
    background-color: ${({ theme }) => theme.Colors.Background.Standard.Primary};
  `,
  Secondary: css`
    background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  `,
};

export const FitContainer = styled.div<{ color: "Primary" | "Secondary"; padding?: string }>`
  height: fit-content;
  width: 100%;

  border-radius: ${({ theme }) => theme.Component.Radius[400]};

  ${({ color }) => fitContainerBackgroundColors[color]}
  padding: ${({ theme, padding }) => (padding ? padding : `${theme.Component.Spacing[300]} ${theme.Component.Spacing[550]}`)};

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[500]};
`;

export const FillContainer = styled.div<{ padding?: string }>`
  height: 100%;
  width: 100%;

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[550]};
  overflow: auto;

  padding: ${({ theme, padding }) => (padding ? padding : `${theme.Component.Spacing[550]} ${theme.Component.Spacing[550]}`)};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};

  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
`;

const segmentColors = {
  Green: css`
    background-color: ${({ theme }) => theme.Colors.Core.Status.Translucent.Positive};
    color: ${({ theme }) => theme.Colors.Core.Status.Positive};
  `,
  Yellow: css`
    background-color: ${({ theme }) => theme.Colors.Core.Status.Translucent.Warning};
    color: ${({ theme }) => theme.Colors.Solid.Orange};
  `,
  Red: css`
    background-color: ${({ theme }) => theme.Colors.Core.Status.Translucent.Negative};
    color: ${({ theme }) => theme.Colors.Core.Status.Negative};
  `,
};

export const Segment = styled.div<{ color: "Green" | "Yellow" | "Red" }>`
  width: 5rem;
  height: 2.5rem;

  display: inline-flex;
  justify-content: center;
  align-items: center;

  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  ${typo("Callout", "regular")}

  ${({ color }) => segmentColors[color]}
`;
