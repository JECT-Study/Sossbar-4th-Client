'use client';

import Link from 'next/link';
import { useCallback, useState } from 'react';

import { ArrowLeftIcon, CopyIcon, RoundCheckIcon } from '@/shared/assets/icons';
import { Button } from '@/shared/components/button';
import { CopyFeedbackTooltip } from '@/shared/components/copy-feedback-tooltip';
import { ConfirmationDialog } from '@/shared/components/dialog/confirmation-dialog';
import { useCopyLinkFeedback } from '@/shared/hooks/use-copy-link-feedback';
import { cn } from '@/shared/lib/cn';

import type { ProjectStatus } from '../../project.types';

import { useConfirmProjectMembers } from '../../project.hooks';
import { buildProjectInviteUrl } from '../../project.lib';

interface Props {
  projectId: number;
  projectStatus: ProjectStatus;
  isLeader: boolean;
  projectLink: string;
  inviterName?: string;
}

export const ProjectDetailHeading = ({ projectId, projectStatus, isLeader, projectLink, inviterName }: Props) => {
  const isInProgress = projectStatus === 'IN_PROGRESS';
  const isCompleted = projectStatus === 'COMPLETED';
  // 팀 확정 후에도 초대 링크 복사·비활성 확정 버튼을 노출한다 (Figma 방장 확정 완료 시점).
  const showLeaderActions = isLeader && (isInProgress || isCompleted);
  const isConfirmDisabled = !isInProgress;
  const { open, message, close, copyLink } = useCopyLinkFeedback();
  const { mutateAsync: confirmMembers, isPending: isConfirming } = useConfirmProjectMembers(projectId);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const handleCopyInviteLink = () => {
    void copyLink(buildProjectInviteUrl(projectLink, inviterName));
  };

  const handleConfirmOpenChange = useCallback((next: boolean) => {
    if (!next) {
      setConfirmError(null);
    }
    setConfirmOpen(next);
  }, []);

  const handleConfirmMembers = useCallback(async () => {
    setConfirmError(null);
    try {
      await confirmMembers();
      setConfirmOpen(false);
    } catch {
      setConfirmError('팀 확정에 실패했습니다. 다시 시도해주세요.');
    }
  }, [confirmMembers]);

  return (
    <>
      <header
        className={cn(
          'lg:border-border-gray-light flex flex-col pt-8 pb-5 lg:gap-0 lg:border-b-[3px] lg:pt-15.5 lg:pb-8',
          // 방장: 액션 버튼 행 아래 구분선. 팀원: 모바일은 제목만(Figma), 데스크톱은 구분선 유지.
          showLeaderActions && 'border-border-gray-light gap-5 border-b-[3px]',
        )}
      >
        <div className="flex items-end justify-between">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex items-center gap-1 lg:block">
              <Link
                href="/projects"
                aria-label="프로젝트 관리로 돌아가기"
                className="text-text-basic inline-flex size-6 shrink-0 items-center justify-center lg:hidden"
              >
                <ArrowLeftIcon aria-hidden className="size-6" />
              </Link>
              <h1 className="text-heading-sm lg:text-heading-lg text-text-basic font-bold">프로젝트 상세</h1>
            </div>
            <p className="text-body-base text-text-subtle hidden lg:block">
              프로젝트 정보와 팀원을 확인하고, 필요하면 수정할 수 있어요.
            </p>
          </div>

          {showLeaderActions ? (
            <div className="hidden items-center gap-2 lg:flex">
              <div className="relative inline-flex">
                <Button
                  type="button"
                  variant="secondary"
                  size="medium"
                  leftIcon={<CopyIcon aria-hidden className="size-4" />}
                  className={cn(open && 'bg-button-secondary-fill-pressed')}
                  onClick={handleCopyInviteLink}
                >
                  초대 링크 복사
                </Button>
                <CopyFeedbackTooltip open={open} onClose={close} message={message} />
              </div>
              <Button
                type="button"
                variant="primary"
                size="medium"
                leftIcon={<RoundCheckIcon aria-hidden className="size-4" />}
                disabled={isConfirmDisabled || isConfirming}
                onClick={() => setConfirmOpen(true)}
              >
                우리 팀 확정하기
              </Button>
            </div>
          ) : null}
        </div>

        {showLeaderActions ? (
          <div className="flex items-start gap-2 lg:hidden">
            <div className="relative min-w-0 flex-1">
              <Button
                type="button"
                variant="secondary"
                size="medium"
                leftIcon={<CopyIcon aria-hidden className="size-4" />}
                className={cn('h-11 w-full justify-center', open && 'bg-button-secondary-fill-pressed')}
                onClick={handleCopyInviteLink}
              >
                초대 링크 복사
              </Button>
              <CopyFeedbackTooltip open={open} onClose={close} message={message} />
            </div>
            <Button
              type="button"
              variant="primary"
              size="medium"
              leftIcon={<RoundCheckIcon aria-hidden className="size-4" />}
              className="h-11 min-w-0 flex-1 justify-center"
              disabled={isConfirmDisabled || isConfirming}
              onClick={() => setConfirmOpen(true)}
            >
              우리 팀 확정하기
            </Button>
          </div>
        ) : null}
      </header>

      <ConfirmationDialog
        open={confirmOpen}
        title="팀 확정하기"
        description="확정 후에는 팀원 추가 및 프로젝트 정보 수정이 불가능합니다. 진행하시겠습니까?"
        confirmText="확정하기"
        cancelText="취소"
        onOpenChange={handleConfirmOpenChange}
        onConfirm={handleConfirmMembers}
        isConfirming={isConfirming}
        errorMessage={confirmError ?? undefined}
      />
    </>
  );
};
