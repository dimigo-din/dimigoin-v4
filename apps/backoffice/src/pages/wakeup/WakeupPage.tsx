import { Fragment, useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import {
  deleteWakeupSong,
  getWakeupSongList,
  selectWakeupSong,
  type WakeupApply,
} from "../../api/wakeup.ts";
import { UIButton, UIItemList, UISectionHeader } from "../../components/ui";
import { EmptyState, PageContainer } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";

const ContentWrapper = styled.div`
  flex: 1;
  min-height: 0;
  width: 100%;

  display: flex;
  gap: ${({ theme }) => theme.Component.Spacing[400]};

  @media (max-width: 900px) {
    flex-direction: column;
  }
`;

const Section = styled.section`
  flex: 1;
  min-height: 0;
  min-width: 0;

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
`;

const WakeupList = styled.div`
  flex: 1;
  min-height: 0;

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};

  padding: ${({ theme }) => `0 ${theme.Component.Spacing[300]} ${theme.Component.Spacing[300]}`};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  overflow-y: auto;
`;

const GradeHeader = styled(UISectionHeader)`
  position: sticky;
  top: 0;
  z-index: 1;
  padding: ${({ theme }) => `${theme.Component.Spacing[300]} ${theme.Component.Spacing[100]} ${theme.Component.Spacing[100]}`};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
`;

const Item = styled(UIItemList)`
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};

  @media (max-width: 900px) {
    flex-wrap: wrap;
  }
`;

const ThumbnailButton = styled.button`
  flex: 0 0 auto;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  overflow: hidden;

  img {
    display: block;
    width: 112px;
    height: 72px;
    object-fit: cover;

    @media (max-width: 900px) {
      width: 96px;
      height: 64px;
    }
  }
`;

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
`;

const GRADES = [1, 2, 3] as const;

type Gender = WakeupApply["gender"];

type WakeupApplyItemProps = {
  apply: WakeupApply;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
};

function WakeupApplyItem({ apply, onDelete, onSelect }: WakeupApplyItemProps) {
  const up = apply.wakeupSongVote.filter((v) => v.upvote).length;
  const down = apply.wakeupSongVote.filter((v) => !v.upvote).length;
  return (
    <Item
      title={`${apply.video_title.substring(0, 20)}${apply.video_title.length > 20 ? "..." : ""}`}
      content={`좋아요 ${up}개 · 싫어요 ${down}개`}
      leading={
        <ThumbnailButton
          type="button"
          aria-label={`${apply.video_title} 열기`}
          onClick={() => {
            window.open(`https://www.youtube.com/watch?v=${apply.video_id}`, "_blank");
          }}
        >
          <img src={apply.video_thumbnail} alt={apply.video_title} />
        </ThumbnailButton>
      }
      trailing={
        <Actions>
          <UIButton
            size="Small"
            tone="Negative"
            variant="Secondary"
            onClick={() => onDelete(apply.id)}
          >
            삭제
          </UIButton>
          <UIButton size="Small" leadingIcon="check" onClick={() => onSelect(apply.id)}>
            확정
          </UIButton>
        </Actions>
      }
    />
  );
}

type WakeupGenderSectionProps = {
  applies: WakeupApply[] | null | undefined;
  gender: Gender;
  title: string;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
};

function WakeupGenderSection({
  applies,
  gender,
  title,
  onDelete,
  onSelect,
}: WakeupGenderSectionProps) {
  return (
    <Section>
      <UISectionHeader
        size="Medium"
        leftIcon="artist"
        title={title}
        value={`${applies?.filter((a) => a.gender === gender).length ?? 0}건`}
      />
      <WakeupList>
        {GRADES.map((grade) => {
          const gradeApplies = applies?.filter(
            (apply) => apply.gender === gender && apply.user.grade === grade,
          );

          return (
            <Fragment key={grade}>
              <GradeHeader size="Small" title={`${grade}학년`} titleAs="h3" />
              {gradeApplies && gradeApplies.length > 0 ? (
                gradeApplies.map((apply) => (
                  <WakeupApplyItem
                    key={apply.id}
                    apply={apply}
                    onDelete={onDelete}
                    onSelect={onSelect}
                  />
                ))
              ) : (
                <EmptyState style={{ minHeight: 64 }}>신청 내역이 없습니다.</EmptyState>
              )}
            </Fragment>
          );
        })}
      </WakeupList>
    </Section>
  );
}

function WakeupPage() {
  const { showToast } = useToast();

  const [applies, setApplies] = useState<WakeupApply[] | null>();

  const updateScreen = useCallback(() => {
    getWakeupSongList()
      .then((data) => {
        setApplies(
          data.sort(
            (a, b) =>
              b.wakeupSongVote.filter((v) => v.upvote).length -
              a.wakeupSongVote.filter((v) => v.upvote).length,
          ),
        );
      })
      .catch((e) => {
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  }, [showToast]);

  const selectSong = (id: string) => {
    if (!confirm("확정하시겠습니까?")) return;
    selectWakeupSong(id)
      .then(() => {
        showToast("성공했습니다.", "info");
        const selectedApply = applies?.find((a) => a.id === id);
        if (selectedApply) {
          window.open(`https://www.youtube.com/watch?v=${selectedApply.video_id}`, "_blank");
        }
        updateScreen();
      })
      .catch((e) => {
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  const deleteSong = (id: string) => {
    if (!confirm("삭제하시겠습니까?")) return;
    deleteWakeupSong(id)
      .then(() => {
        showToast("성공했습니다.", "info");
        updateScreen();
      })
      .catch((e) => {
        showToast(e.response.data.error.message || e.response.data.error, "danger");
      });
  };

  useEffect(() => {
    updateScreen();
  }, [updateScreen]);

  return (
    <PageContainer>
      <ContentWrapper>
        <WakeupGenderSection
          applies={applies}
          gender="male"
          title="남학생 기상송 신청목록"
          onDelete={deleteSong}
          onSelect={selectSong}
        />
        <WakeupGenderSection
          applies={applies}
          gender="female"
          title="여학생 기상송 신청목록"
          onDelete={deleteSong}
          onSelect={selectSong}
        />
      </ContentWrapper>
    </PageContainer>
  );
}

export default WakeupPage;
