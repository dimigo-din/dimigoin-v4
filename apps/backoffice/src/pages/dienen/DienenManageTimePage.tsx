import { UIBadge, UIHeader } from "../../components/ui";
import { PageContainer, Panel } from "../../layouts/PageLayout.tsx";

export default function DienenManageTimePage() {
  return (
    <PageContainer>
      <Panel $maxWidth="42.5rem">
        <UIHeader
          title="급식 시간 관리"
          subTitle={
            <UIBadge tone="Accent" leadingIcon="draw">
              개발중
            </UIBadge>
          }
          content="급식 시간 관리 기능은 현재 개발중입니다. 우선은 조회/미루기 기능을 먼저 제공하고, 시간표 등록/수정은 안정화 후 순차 적용할 예정입니다."
        />
      </Panel>
    </PageContainer>
  );
}
