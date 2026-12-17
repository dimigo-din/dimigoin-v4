import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import styled from "styled-components";
import { getPermission, getRedirectUri, googleLogin, logout } from "../../api/auth.ts";
import GoogleLogo from "../../assets/icons/google.svg?react";
import { UIActionButton } from "../../components/ui";
import { useToast } from "../../providers/ToastProvider.tsx";
import { parseJwt } from "../../utils/jwt.ts";
import LoginLayout from "./LoginLayout.tsx";

const GoogleMark = styled(GoogleLogo)`
  width: 1.25rem;
  height: 1.25rem;
`;

function LoginPage() {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const handleLoginClick = () => {
    getRedirectUri()
      .then((url) => {
        location.href = url;
      })
      .catch(() => {
        showToast("서버에 연결할 수 없습니다", "danger");
      });
  };

  useEffect(() => {
    const code = searchParams.get("code") as string;
    if (code) {
      showToast("로그인중입니다...", "info");
      googleLogin(code)
        .then(({ accessToken }) => {
          const payload = parseJwt(accessToken);

          getPermission()
            .then((res) => {
              const permissions = res;

              // 권한 체크
              if (permissions.length === 0) {
                showToast("권한이 없습니다.", "danger");
                logout();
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
            })
            .catch((e) => {
              console.error("Permission check failed:", e);
              showToast("권한 확인에 실패했습니다.", "danger");
              logout();
            });
        })
        .catch((e) => {
          console.error(e);
          showToast("로그인에 실패했습니다.", "danger");
          showToast(e.response?.data?.error || "알 수 없는 오류가 발생했습니다.", "danger");
        });
    }
  }, []);

  return (
    <LoginLayout>
      <UIActionButton
        primary={{
          label: "디미고 구글 계정으로 로그인",
          leadingArea: <GoogleMark aria-hidden="true" />,
          onClick: handleLoginClick,
        }}
        secondary={{
          label: "비밀번호 로그인",
          onClick: () => navigate("/login/pw"),
        }}
      />
    </LoginLayout>
  );
}

export default LoginPage;
