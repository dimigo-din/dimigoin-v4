import { AxiosError } from "axios";
import { useState } from "react";
import styled from "styled-components";
import { getTodayWakeup } from "../../api/wakeup.ts";
import { UIButton, UIButtonGroup, UIHeader } from "../../components/ui";
import { useToast } from "../../providers/ToastProvider.tsx";

const Wrapper = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.Colors.Background.Standard.Primary};
  padding: ${({ theme }) => theme.Component.Spacing[400]};
`;

const Card = styled.div`
  width: min(26.25rem, 100%);
  border-radius: ${({ theme }) => theme.Component.Radius[600]};
  background: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  padding: ${({ theme }) => theme.Component.Spacing[500]};

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[500]};

  @media (max-width: 480px) {
    > div > div {
      flex-direction: column;
    }
  }
`;

function OpenWakeup() {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const run = async (gender: "male" | "female") => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const res = await getTodayWakeup(gender);
      window.open(`https://www.youtube.com/watch?v=${res.video_id}`, "_blank");
    } catch (error) {
      console.error(error);
      const e = error as AxiosError<{ error?: { message?: string } | string }>;
      const message =
        typeof e.response?.data?.error === "string"
          ? e.response?.data?.error
          : e.response?.data?.error?.message || "기상송 정보를 불러오지 못했습니다.";

      showToast(message, "danger");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Wrapper>
      <Card>
        <UIHeader title="기상송 선택" content="원하는 생활관의 오늘 기상송을 선택해 열어보세요." />
        <UIButtonGroup>
          <UIButton
            size="Large"
            leadingIcon="artist"
            disabled={isLoading}
            onClick={() => run("male")}
          >
            학봉관 기상송
          </UIButton>
          <UIButton
            size="Large"
            leadingIcon="artist"
            disabled={isLoading}
            onClick={() => run("female")}
          >
            우정학사 기상송
          </UIButton>
        </UIButtonGroup>
      </Card>
    </Wrapper>
  );
}

export default OpenWakeup;
