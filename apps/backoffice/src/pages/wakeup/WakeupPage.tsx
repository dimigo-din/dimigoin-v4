import { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import {
  deleteWakeupSong,
  getWakeupSongList,
  selectWakeupSong,
  type WakeupApply,
} from "../../api/wakeup.ts";
import { UIButton, UIIcon, UIItemList, UISectionHeader } from "../../components/ui";
import { EmptyState, PageContainer } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { mobile } from "../../styles/media.ts";
import { typo } from "../../styles/mixins.ts";
import { rem } from "../../styles/units.ts";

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

const GradeHeader = styled.h3`
  position: sticky;
  top: 0;
  z-index: 1;
  margin: 0;
  padding: ${({ theme }) => `${theme.Component.Spacing[300]} 0 ${theme.Component.Spacing[100]}`};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
`;

const GradeToggle = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding: ${({ theme }) => `${theme.Component.Spacing[200]} ${theme.Component.Spacing[200]}`};
  border: 0;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  background: transparent;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  cursor: pointer;
  text-align: left;
  ${typo("Body", "strong")}

  &:hover {
    background-color: ${({ theme }) => theme.Colors.Components.Interaction.Hover};
  }

  &:focus-visible {
    outline: 0.125rem solid ${({ theme }) => theme.Colors.Core.Brand.Secondary};
    outline-offset: -0.125rem;
  }

  > span:first-of-type {
    flex: 1 1 auto;
  }

  > svg {
    color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
    transition: transform 200ms ease;
  }

  &[aria-expanded="false"] > svg {
    transform: rotate(-90deg);
  }
`;

const GradeCount = styled.span`
  color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  ${typo("Footnote", "regular")}
`;

/** 접힘/펼침 애니메이션 (grid-template-rows 0fr ↔ 1fr) */
const Collapse = styled.div<{ $open: boolean }>`
  display: grid;
  grid-template-rows: ${({ $open }) => ($open ? "1fr" : "0fr")};
  transition: grid-template-rows 220ms ease;

  > div {
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.Component.Spacing[200]};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const SongTitle = styled.span`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  word-break: break-all;
`;

const Item = styled(UIItemList)`
  flex-wrap: nowrap;
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};

  > div {
    min-width: 0;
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
    width: 7rem;
    height: 4.5rem;
    object-fit: cover;

    @media (max-width: 900px) {
      width: 6rem;
      height: 4rem;
    }

    ${mobile} {
      width: 4.5rem;
      height: 3rem;
    }
  }
`;

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.Component.Spacing[200]};

  ${mobile} {
    flex-direction: column;
  }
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
      title={<SongTitle title={apply.video_title}>{apply.video_title}</SongTitle>}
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
  const [collapsed, setCollapsed] = useState<Set<number>>(() => new Set());
  const toggle = (grade: number) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(grade)) next.delete(grade);
      else next.add(grade);
      return next;
    });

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
          const gradeApplies =
            applies?.filter((apply) => apply.gender === gender && apply.user.grade === grade) ?? [];
          const open = !collapsed.has(grade);
          const panelId = `wakeup-${gender}-${grade}`;

          return (
            <div key={grade}>
              <GradeHeader>
                <GradeToggle
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => toggle(grade)}
                >
                  <span>{grade}학년</span>
                  <GradeCount>{gradeApplies.length}건</GradeCount>
                  <UIIcon name="keyboard_arrow_down" size={20} />
                </GradeToggle>
              </GradeHeader>
              <Collapse $open={open} id={panelId}>
                <div inert={!open}>
                  {gradeApplies.length > 0 ? (
                    gradeApplies.map((apply) => (
                      <WakeupApplyItem
                        key={apply.id}
                        apply={apply}
                        onDelete={onDelete}
                        onSelect={onSelect}
                      />
                    ))
                  ) : (
                    <EmptyState style={{ minHeight: rem(64) }}>신청 내역이 없습니다.</EmptyState>
                  )}
                </div>
              </Collapse>
            </div>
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
