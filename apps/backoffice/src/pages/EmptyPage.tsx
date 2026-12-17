import styled from "styled-components";
import Logo from "../assets/icons/dimigoin.svg?react";
import { typo } from "../styles/mixins.ts";

const Wrapper = styled.div`
  height: 100%;
  width: 100%;

  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: ${({ theme }) => theme.Colors.Background.Standard.Primary};
`;

const Title = styled.div`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Title", "strong")}

  > svg {
    height: 1.75rem;
    width: 1.75rem;
  }
`;

function EmptyPage() {
  return (
    <Wrapper>
      <Title>
        <Logo aria-hidden="true" />
        <p>디미고인</p>
      </Title>
    </Wrapper>
  );
}

export default EmptyPage;
