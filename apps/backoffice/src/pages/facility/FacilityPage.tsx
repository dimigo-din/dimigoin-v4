import { format } from "date-fns";
import { useEffect, useState } from "react";
import styled from "styled-components";
import {
  changeFacilityReportStatus,
  deleteFacilityComment,
  deleteFacilityImg,
  deleteFacilityReport,
  type FacilityReport,
  type FacilityReportListItem,
  type FacilityReportStatus,
  type FacilityReportType,
  getFacilityImgObjectUrl,
  getFacilityReport,
  getFacilityReportList,
  postFacilityComment,
} from "../../api/facility.ts";
import Loading from "../../components/Loading.tsx";
import SelectionDialog from "../../components/SelectionDialog.tsx";
import {
  type BadgeTone,
  UIBadge,
  UIButton,
  UIDivider,
  UIHeader,
  UIIconButton,
  UIInput,
  UIItemList,
  UISectionHeader,
  UISegmentedControl,
  UISelectField,
} from "../../components/ui";
import { EmptyState, Panel } from "../../layouts/PageLayout.tsx";
import { useToast } from "../../providers/ToastProvider.tsx";
import { typo } from "../../styles/mixins.ts";
import { rem } from "../../styles/units.ts";

// ─── Layout ──────────────────────────────────────────────────────────────────

const Wrapper = styled.div`
  height: 100%;
  width: 100%;
  display: flex;
  align-items: stretch;
  gap: ${({ theme }) => theme.Component.Spacing[550]};
  padding: ${({ theme }) => theme.Component.Spacing[550]};
  overflow-y: auto;

  @media (max-width: 1200px) {
    gap: ${({ theme }) => theme.Component.Spacing[400]};
    padding: ${({ theme }) => theme.Component.Spacing[400]};
  }

  @media (max-width: 900px) {
    height: auto;
    min-height: 100%;
    flex-direction: column;
    padding: ${({ theme }) => theme.Component.Spacing[300]};
  }
`;

const ReportListContainer = styled.div`
  height: 100%;
  width: 65%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding: ${({ theme }) => theme.Component.Spacing[300]};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  overflow-y: auto;

  @media (max-width: 900px) {
    width: 100%;
    height: auto;
    min-height: 21.25rem;
  }
`;

const ControllerContainer = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[400]};
  overflow-y: auto;

  @media (max-width: 900px) {
    height: auto;
    overflow: visible;
  }
`;

// ─── Report Row ──────────────────────────────────────────────────────────────

const ReportRow = styled(UIItemList)<{ $selected: boolean }>`
  flex: 0 0 auto;
  background-color: ${({ theme, $selected }) =>
    $selected ? theme.Colors.Core.Brand.Tertiary : theme.Colors.Components.Fill.Standard.Primary};
  box-shadow: inset 0 0 0 ${({ $selected }) => ($selected ? "0.125rem" : "1px")}
    ${({ theme, $selected }) => ($selected ? theme.Colors.Core.Brand.Primary : theme.Colors.Line.Outline)};
`;

// ─── Pagination ───────────────────────────────────────────────────────────────

const PageNav = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};

  > button {
    flex: 1 1 0;
  }
`;

const PageNum = styled.span`
  flex: 0 0 auto;
  padding: 0 ${({ theme }) => theme.Component.Spacing[200]};
  white-space: nowrap;
  text-align: center;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Callout", "strong")}
`;

// ─── Dialog ───────────────────────────────────────────────────────────────────

const DialogContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[500]};
  height: 100%;
`;

const DialogTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.Component.Spacing[300]};
`;

const BadgeRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  align-items: center;
`;

const DialogSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  flex-shrink: 0;
`;

const BodyText = styled.p`
  margin: 0;
  padding: ${({ theme }) => theme.Component.Spacing[400]};
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  white-space: pre-wrap;
  word-break: break-word;
  ${typo("Paragraph_Large", "weak")}
`;

// ─── Images ───────────────────────────────────────────────────────────────────

const ImageRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  overflow-x: auto;
  padding-bottom: ${({ theme }) => theme.Component.Spacing[100]};
`;

const ImageWrapper = styled.div`
  position: relative;
  flex-shrink: 0;
  width: 6rem;
  height: 6rem;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  overflow: hidden;
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Secondary};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.Colors.Line.Outline};

  > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ImagePlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  ${typo("Caption", "regular")}
`;

const ImageDeleteBtn = styled(UIIconButton)`
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
`;

// ─── Comments ─────────────────────────────────────────────────────────────────

const CommentList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[100]};
  max-height: 24dvh;
  overflow-y: auto;
`;

const Comment = styled(UIItemList)`
  padding: ${({ theme }) => `${theme.Component.Spacing[300]} ${theme.Component.Spacing[400]}`};
  background-color: ${({ theme }) => theme.Colors.Background.Standard.Secondary};
`;

const CommentInputRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  align-items: center;
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function typeLabel(t: FacilityReportType): string {
  return { suggest: "제안", broken: "파손", danger: "위험" }[t] ?? t;
}

function typeTone(t: FacilityReportType): BadgeTone {
  return t === "suggest" ? "Positive" : t === "broken" ? "Warning" : "Negative";
}

function statusTone(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (s === "done") return "Positive";
  if (s === "under_review" || s === "working") return "Solid";
  if (s === "failed") return "Negative";
  return "Grayscale";
}

const STATUS_OPTIONS = [
  { label: "대기", value: "waiting" },
  { label: "검토중", value: "under_review" },
  { label: "처리중", value: "working" },
  { label: "완료", value: "done" },
  { label: "무시됨", value: "ignored" },
  { label: "수리실패", value: "failed" },
];

function statusLabel(s: string): string {
  return (
    {
      waiting: "대기",
      under_review: "검토중",
      working: "처리중",
      done: "완료",
      ignored: "무시됨",
      failed: "수리실패",
    }[s.toLowerCase()] ?? "대기"
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function FacilityPage() {
  const { showToast } = useToast();

  const [reports, setReports] = useState<FacilityReportListItem[] | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filterType, setFilterType] = useState<FacilityReportType | "all">("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const [selectedReport, setSelectedReport] = useState<FacilityReport | null>(null);
  const [imgUrls, setImgUrls] = useState<{ id: string; url: string }[]>([]);
  const [newComment, setNewComment] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);

  const loadPage = async (p: number) => {
    setReports(null);
    try {
      const data = await getFacilityReportList(p);
      setReports(data);
      setPage(p);
      setHasMore(data.length === 10);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: { message?: string } | string } } };
      showToast(
        err.response?.data?.error
          ? typeof err.response.data.error === "string"
            ? err.response.data.error
            : (err.response.data.error.message ?? "목록을 불러올 수 없습니다.")
          : "목록을 불러올 수 없습니다.",
        "danger",
      );
    }
  };

  const openReport = async (id: string) => {
    try {
      const detail = await getFacilityReport(id);
      setSelectedReport(detail);
      if (detail.file.length > 0) {
        const urls = await Promise.all(
          detail.file.map(async (img) => ({
            id: img.id,
            url: await getFacilityImgObjectUrl(img.id),
          })),
        );
        setImgUrls(urls);
      } else {
        setImgUrls([]);
      }
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: { message?: string } | string } } };
      showToast(
        err.response?.data?.error
          ? typeof err.response.data.error === "string"
            ? err.response.data.error
            : (err.response.data.error.message ?? "제보를 불러올 수 없습니다.")
          : "제보를 불러올 수 없습니다.",
        "danger",
      );
    }
  };

  const handleClose = () => setSelectedReport(null);

  const handleCloseEnd = () => {
    imgUrls.forEach((u) => URL.revokeObjectURL(u.url));
    setImgUrls([]);
    setNewComment("");
  };

  const handleStatusChange = async (status: string) => {
    if (!selectedReport) return;
    try {
      await changeFacilityReportStatus(selectedReport.id, status as FacilityReportStatus);
      setSelectedReport((p) => (p ? { ...p, status } : null));
      setReports(
        (prev) => prev?.map((r) => (r.id === selectedReport.id ? { ...r, status } : r)) ?? null,
      );
      showToast("상태가 변경되었습니다.", "info");
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: { message?: string } | string } } };
      showToast(
        err.response?.data?.error
          ? typeof err.response.data.error === "string"
            ? err.response.data.error
            : (err.response.data.error.message ?? "상태 변경에 실패했습니다.")
          : "상태 변경에 실패했습니다.",
        "danger",
      );
    }
  };

  const handlePostComment = async () => {
    if (!selectedReport || !newComment.trim()) return;
    setCommentLoading(true);
    try {
      const comment = await postFacilityComment(selectedReport.id, newComment.trim());
      setSelectedReport((p) => (p ? { ...p, comment: [comment, ...p.comment] } : null));
      setNewComment("");
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: { message?: string } | string } } };
      showToast(
        err.response?.data?.error
          ? typeof err.response.data.error === "string"
            ? err.response.data.error
            : (err.response.data.error.message ?? "댓글 작성에 실패했습니다.")
          : "댓글 작성에 실패했습니다.",
        "danger",
      );
    } finally {
      setCommentLoading(false);
    }
  };

  const handleDeleteComment = async (id: string) => {
    if (!confirm("댓글을 삭제하시겠습니까?")) return;
    try {
      await deleteFacilityComment(id);
      setSelectedReport((p) =>
        p ? { ...p, comment: p.comment.filter((c) => c.id !== id) } : null,
      );
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: { message?: string } | string } } };
      showToast(
        err.response?.data?.error
          ? typeof err.response.data.error === "string"
            ? err.response.data.error
            : (err.response.data.error.message ?? "댓글 삭제에 실패했습니다.")
          : "댓글 삭제에 실패했습니다.",
        "danger",
      );
    }
  };

  const handleDeleteImg = async (id: string) => {
    try {
      await deleteFacilityImg(id);
      const entry = imgUrls.find((u) => u.id === id);
      if (entry) URL.revokeObjectURL(entry.url);
      setImgUrls((p) => p.filter((u) => u.id !== id));
      setSelectedReport((p) => (p ? { ...p, file: p.file.filter((f) => f.id !== id) } : null));
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: { message?: string } | string } } };
      showToast(
        err.response?.data?.error
          ? typeof err.response.data.error === "string"
            ? err.response.data.error
            : (err.response.data.error.message ?? "이미지 삭제에 실패했습니다.")
          : "이미지 삭제에 실패했습니다.",
        "danger",
      );
    }
  };

  const handleDeleteReport = async () => {
    if (!selectedReport || !confirm("정말 삭제하시겠습니까?")) return;
    const id = selectedReport.id;
    try {
      await deleteFacilityReport(id);
      setReports((p) => p?.filter((r) => r.id !== id) ?? null);
      handleClose();
      showToast("제보가 삭제되었습니다.", "info");
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: { message?: string } | string } } };
      showToast(
        err.response?.data?.error
          ? typeof err.response.data.error === "string"
            ? err.response.data.error
            : (err.response.data.error.message ?? "제보 삭제에 실패했습니다.")
          : "제보 삭제에 실패했습니다.",
        "danger",
      );
    }
  };

  useEffect(() => {
    loadPage(1);
  }, []);

  const filtered = (reports ?? []).filter((r) => {
    const typeMatch = filterType === "all" || r.report_type === filterType;
    const statusMatch = filterStatus === "all" || r.status.toLowerCase() === filterStatus;
    return typeMatch && statusMatch;
  });

  return (
    <Wrapper>
      <ReportListContainer>
        <UISectionHeader
          size="Small"
          leftIcon="apartment"
          title="시설 제보"
          value={reports ? `${filtered.length}건` : undefined}
        />
        {reports === null ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <EmptyState>접수된 제보가 없습니다.</EmptyState>
        ) : (
          filtered.map((report) => (
            <ReportRow
              key={report.id}
              $selected={selectedReport?.id === report.id}
              leading={
                <UIBadge tone={typeTone(report.report_type)}>
                  {typeLabel(report.report_type)}
                </UIBadge>
              }
              title={report.subject}
              subTitle={`${report.user.name} · ${format(new Date(report.created_at), "yyyy-MM-dd")}`}
              trailing={
                <UIBadge tone={statusTone(report.status)}>{statusLabel(report.status)}</UIBadge>
              }
              onClick={() => {
                if (selectedReport?.id === report.id) {
                  handleClose();
                } else {
                  openReport(report.id);
                }
              }}
            />
          ))
        )}
      </ReportListContainer>

      <ControllerContainer>
        <Panel>
          <UISectionHeader size="Small" leftIcon="filter" title="제보 필터" />
          <UISegmentedControl
            aria-label="제보 종류"
            items={[
              { label: "모두", value: "all" },
              { label: "제안", value: "suggest" },
              { label: "파손", value: "broken" },
              { label: "위험", value: "danger" },
            ]}
            value={filterType}
            onChange={(v) => setFilterType(v as FacilityReportType | "all")}
          />
          <UISelectField
            aria-label="처리 상태"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            options={[{ label: "모든 상태", value: "all" }, ...STATUS_OPTIONS]}
          />
        </Panel>
        <Panel>
          <UISectionHeader size="Small" leftIcon="article" title="페이지 이동" />
          <PageNav>
            <UIButton
              disabled={page === 1}
              tone="Grayscale"
              variant="Secondary"
              leadingIcon="arrow_back_ios"
              onClick={() => loadPage(page - 1)}
            >
              이전
            </UIButton>
            <PageNum aria-live="polite">{page} 페이지</PageNum>
            <UIButton
              disabled={!hasMore}
              tone="Grayscale"
              variant="Secondary"
              trailingIcon="arrow_forward_ios"
              onClick={() => loadPage(page + 1)}
            >
              다음
            </UIButton>
          </PageNav>
        </Panel>
      </ControllerContainer>

      <SelectionDialog
        isOpen={selectedReport !== null}
        closeAction={handleClose}
        onCloseEnd={handleCloseEnd}
      >
        {selectedReport && (
          <DialogContent>
            <DialogTop>
              <BadgeRow>
                <UIBadge tone={typeTone(selectedReport.report_type)}>
                  {typeLabel(selectedReport.report_type)}
                </UIBadge>
                <UIBadge tone={statusTone(selectedReport.status)}>
                  {statusLabel(selectedReport.status)}
                </UIBadge>
              </BadgeRow>
              <UIIconButton icon="close" tone="Badged" aria-label="닫기" onClick={handleClose} />
            </DialogTop>
            <UIHeader
              title={selectedReport.subject}
              titleAs="h2"
              subTitle={`${selectedReport.user.name} · ${format(new Date(selectedReport.created_at), "yyyy-MM-dd")}`}
            />

            <UIDivider />

            <DialogSection>
              <UISectionHeader size="Small" title="상태 변경" titleAs="h3" />
              <UISelectField
                aria-label="상태 변경"
                value={selectedReport.status.toLowerCase()}
                onChange={(e) => handleStatusChange(e.target.value)}
                options={STATUS_OPTIONS}
              />
            </DialogSection>

            <DialogSection>
              <UISectionHeader size="Small" title="본문" titleAs="h3" />
              <BodyText>{selectedReport.body}</BodyText>
            </DialogSection>

            {selectedReport.file.length > 0 && (
              <DialogSection>
                <UISectionHeader
                  size="Small"
                  title="첨부 이미지"
                  value={`${selectedReport.file.length}장`}
                  titleAs="h3"
                />
                <ImageRow>
                  {selectedReport.file.map((img) => {
                    const url = imgUrls.find((u) => u.id === img.id)?.url;
                    return (
                      <ImageWrapper key={img.id}>
                        {url ? (
                          <img src={url} alt={img.name} />
                        ) : (
                          <ImagePlaceholder>로딩중...</ImagePlaceholder>
                        )}
                        <ImageDeleteBtn
                          icon="close"
                          size="Medium"
                          tone="Outline"
                          aria-label={`${img.name} 삭제`}
                          onClick={() => handleDeleteImg(img.id)}
                        />
                      </ImageWrapper>
                    );
                  })}
                </ImageRow>
              </DialogSection>
            )}

            <DialogSection>
              <UISectionHeader
                size="Small"
                title="댓글"
                value={`${selectedReport.comment.length}건`}
                titleAs="h3"
              />
              <CommentList>
                {selectedReport.comment.length === 0 ? (
                  <EmptyState style={{ minHeight: rem(64) }}>댓글이 없습니다.</EmptyState>
                ) : (
                  selectedReport.comment.map((c) => (
                    <Comment
                      key={c.id}
                      subTitle={`선생님 · ${format(new Date(c.created_at), "yyyy-MM-dd HH:mm")}`}
                      title={c.text}
                      trailing={
                        <UIButton
                          size="Small"
                          tone="Negative"
                          variant="Secondary"
                          onClick={() => handleDeleteComment(c.id)}
                        >
                          삭제
                        </UIButton>
                      }
                    />
                  ))
                )}
              </CommentList>
              <CommentInputRow>
                <UIInput
                  aria-label="댓글"
                  placeholder="댓글을 입력하세요..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onClear={() => setNewComment("")}
                />
                <UIButton
                  disabled={!newComment.trim() || commentLoading}
                  leadingIcon="add"
                  onClick={handlePostComment}
                >
                  댓글 작성
                </UIButton>
              </CommentInputRow>
            </DialogSection>

            <UIDivider />

            <UIButton
              tone="Negative"
              variant="Secondary"
              leadingIcon="delete"
              fullWidth
              onClick={handleDeleteReport}
            >
              제보 삭제
            </UIButton>
          </DialogContent>
        )}
      </SelectionDialog>
    </Wrapper>
  );
}

export default FacilityPage;
