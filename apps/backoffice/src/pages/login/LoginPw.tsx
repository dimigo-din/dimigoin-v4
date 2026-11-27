import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { getPermission, logout, passwordLogin } from "../../api/auth.ts";
import { UIButton, UIInput, UITextButton } from "../../components/ui";
import { useToast } from "../../providers/ToastProvider.tsx";
import { parseJwt } from "../../utils/jwt.ts";
import LoginLayout from "./LoginLayout.tsx";

const Form = styled.form`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
`;

const Back = styled.div`
  display: flex;
  justify-content: center;
  padding-top: ${({ theme }) => theme.Component.Spacing[200]};
`;

function getErrorMessage(e: unknown) {
  const error = e as { response?: { data?: { error?: unknown } } };
  const apiError = error.response?.data?.error;
  if (typeof apiError === "string") return apiError;
  if (
    apiError &&
    typeof apiError === "object" &&
    "message" in apiError &&
    typeof apiError.message === "string"
  ) {
    return apiError.message;
  }
  return "알 수 없는 오류가 발생했습니다.";
}

function LoginPw() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      showToast("이메일과 비밀번호를 입력해주세요.", "warning");
      return;
    }

    setIsLoading(true);

    try {
      showToast("로그인중입니다...", "info");
      const { accessToken } = await passwordLogin(email.trim(), password);
      const payload = parseJwt(accessToken);

      const permissions = await getPermission();
      if (permissions.length === 0) {
        showToast("권한이 없습니다.", "danger");
        await logout();
        return;
      }

      localStorage.setItem("id", payload.id);
      localStorage.setItem("name", payload.name);
      localStorage.setItem("picture", payload.picture);
      localStorage.setItem("permissions", JSON.stringify(permissions));

      showToast("로그인에 성공하였습니다.", "info");
      setTimeout(() => {
        location.href = "/";
      }, 1500);
    } catch (e) {
      console.error(e);
      showToast("로그인에 실패했습니다.", "danger");
      showToast(getErrorMessage(e), "danger");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LoginLayout>
      <Form onSubmit={onSubmit}>
        <UIInput
          type="email"
          leadingIcon="person"
          value={email}
          placeholder="이메일"
          aria-label="이메일"
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
          disabled={isLoading}
        />
        <UIInput
          type="password"
          leadingIcon="lock"
          value={password}
          placeholder="비밀번호"
          aria-label="비밀번호"
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          disabled={isLoading}
        />
        <UIButton type="submit" size="Large" fullWidth disabled={isLoading}>
          {isLoading ? "로그인 중..." : "비밀번호로 로그인"}
        </UIButton>
      </Form>
      <Back>
        <UITextButton
          size="Small"
          tone="Grayscale"
          leadingIcon="arrow_back"
          onClick={() => navigate("/login")}
        >
          구글 로그인으로 돌아가기
        </UITextButton>
      </Back>
    </LoginLayout>
  );
}

export default LoginPw;
