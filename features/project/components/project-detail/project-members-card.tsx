'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { SuccessIcon, XIcon } from '@/shared/assets/icons';
import { Button } from '@/shared/components/button';
import { ConfirmationDialog } from '@/shared/components/dialog/confirmation-dialog';
import { SectionCard, SectionInfoRow } from '@/shared/components/section-card';

import type { ProjectMemberResponse, ProjectMemberReviewStatus, ProjectStatus } from '../../project.types';

import { useDeleteProjectMember } from '../../project.hooks';
import { buildReviewWriteUrl } from '../../project.lib';
import { ProjectMemberChip } from '../project-member-chip';

interface Props {
  projectId: number;
  members: ProjectMemberResponse[];
  projectStatus: ProjectStatus;
  isLeader: boolean;
  myUserId: number;
}

type PendingRemoveMember = {
  userId: number;
  username: string;
};

const TOAST_DISMISS_MS = 4000;

export const ProjectMembersCard = ({ projectId, members, projectStatus, isLeader, myUserId }: Props) => {
  const [isEditing, setIsEditing] = useState(false);
  const [removedToastName, setRemovedToastName] = useState<string | null>(null);

  // 팀 확정 후에는 수정 불가. 방장에게는 disabled 수정 버튼을 노출한다 (Figma).
  const isEditable = isLeader && projectStatus === 'IN_PROGRESS';
  const showEditAction = isLeader && (projectStatus === 'IN_PROGRESS' || projectStatus === 'COMPLETED');

  useEffect(() => {
    if (removedToastName === null) {
      return;
    }
    const timerId = window.setTimeout(() => setRemovedToastName(null), TOAST_DISMISS_MS);
    return () => window.clearTimeout(timerId);
  }, [removedToastName]);

  const action = !showEditAction ? null : isEditing ? (
    <div className="flex gap-2">
      <Button type="button" variant="tertiary" onClick={() => setIsEditing(false)} className="text-text-basic">
        취소
      </Button>
      <Button
        type="button"
        variant="tertiary"
        onClick={() => setIsEditing(false)}
        className="border-border-gray-dark text-text-basic border"
      >
        저장
      </Button>
    </div>
  ) : (
    <Button
      type="button"
      variant="tertiary"
      size="small"
      disabled={!isEditable}
      onClick={() => setIsEditing(true)}
      className={isEditable ? 'border-border-gray-dark text-text-subtle border' : undefined}
    >
      수정
    </Button>
  );

  return (
    <>
      <SectionCard title="팀원 정보" action={action}>
        {isEditing ? (
          <ProjectMembersEditFields
            projectId={projectId}
            members={members}
            myUserId={myUserId}
            projectStatus={projectStatus}
            onMemberRemoved={setRemovedToastName}
          />
        ) : (
          <ProjectMembersViewFields
            projectId={projectId}
            members={members}
            myUserId={myUserId}
            projectStatus={projectStatus}
          />
        )}
      </SectionCard>

      {removedToastName !== null ? (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-5"
        >
          <div className="bg-surface-inverse pointer-events-auto flex w-full max-w-[360px] items-center gap-2 rounded-2xl px-4 py-3 shadow-[0px_4px_16px_rgba(0,0,0,0.2)]">
            <SuccessIcon aria-hidden className="size-6 shrink-0" />
            <p className="text-body-base text-text-basic-inverse min-w-0 flex-1 font-bold">
              {removedToastName} 님이 팀원 목록에서 삭제 되었습니다.
            </p>
            <button
              type="button"
              className="text-text-basic-inverse flex size-4 shrink-0 items-center justify-center"
              aria-label="알림 닫기"
              onClick={() => setRemovedToastName(null)}
            >
              <XIcon className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
};

interface ViewFieldsProps {
  projectId: number;
  members: ProjectMemberResponse[];
  myUserId: number;
  projectStatus: ProjectStatus;
}

const getMemberReviewStatus = (member: ProjectMemberResponse, myUserId: number): ProjectMemberReviewStatus =>
  member.userId === myUserId ? 'self' : member.reviewWritten === true ? 'completed' : 'writable';

const ProjectMembersViewFields = ({ projectId, members, myUserId, projectStatus }: ViewFieldsProps) => {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-4">
      <SectionInfoRow label="참여한 팀원" align="start">
        <ul className="flex w-full flex-col gap-2 lg:flex-row lg:flex-wrap">
          {members.map((member) => {
            const reviewStatus = getMemberReviewStatus(member, myUserId);

            if (reviewStatus === 'writable') {
              return (
                <li key={member.userId} className="w-full lg:w-auto">
                  <ProjectMemberChip
                    name={member.username}
                    profileImageUrl={member.profileImageUrl}
                    state="writable"
                    onWriteReview={() =>
                      router.push(
                        buildReviewWriteUrl({
                          projectId,
                          revieweeId: member.userId,
                          revieweeName: member.username,
                        }),
                      )
                    }
                  />
                </li>
              );
            }

            return (
              <li key={member.userId} className="w-full lg:w-auto">
                <ProjectMemberChip
                  name={member.username}
                  profileImageUrl={member.profileImageUrl}
                  state={reviewStatus}
                />
              </li>
            );
          })}
        </ul>
      </SectionInfoRow>

      {projectStatus === 'IN_PROGRESS' ? (
        <p className="bg-surface-gray-subtle text-text-subtle text-detail-sm rounded-lg px-4 py-3 text-center">
          팀원이 모두 참여했다면 확정을 눌러주세요
        </p>
      ) : null}
    </div>
  );
};

interface EditFieldsProps {
  projectId: number;
  members: ProjectMemberResponse[];
  myUserId: number;
  projectStatus: ProjectStatus;
  onMemberRemoved: (username: string) => void;
}

const ProjectMembersEditFields = ({
  projectId,
  members,
  myUserId,
  projectStatus,
  onMemberRemoved,
}: EditFieldsProps) => {
  const router = useRouter();
  const { mutateAsync: deleteMember, isPending } = useDeleteProjectMember(projectId);
  const [pendingRemove, setPendingRemove] = useState<PendingRemoveMember | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);

  const closeRemoveDialog = useCallback((open: boolean) => {
    if (!open) {
      setPendingRemove(null);
      setRemoveError(null);
    }
  }, []);

  const handleConfirmRemove = useCallback(async () => {
    if (!pendingRemove) {
      return;
    }
    setRemoveError(null);
    try {
      await deleteMember(pendingRemove.userId);
      onMemberRemoved(pendingRemove.username);
      setPendingRemove(null);
    } catch {
      setRemoveError('팀원 내보내기에 실패했습니다. 다시 시도해주세요.');
    }
  }, [deleteMember, onMemberRemoved, pendingRemove]);

  return (
    <div className="flex flex-col gap-4">
      <SectionInfoRow label="참여한 팀원" align="start">
        <ul className="flex w-full flex-col gap-2 lg:flex-row lg:flex-wrap">
          {members.map((member) => {
            const reviewStatus = getMemberReviewStatus(member, myUserId);
            const canRemove = member.userId !== myUserId;
            const requestRemove = () => setPendingRemove({ userId: member.userId, username: member.username });

            if (reviewStatus === 'writable' && canRemove) {
              return (
                <li key={member.userId} className="w-full lg:w-auto">
                  <ProjectMemberChip
                    name={member.username}
                    profileImageUrl={member.profileImageUrl}
                    state="writable"
                    removable
                    onWriteReview={() =>
                      router.push(
                        buildReviewWriteUrl({
                          projectId,
                          revieweeId: member.userId,
                          revieweeName: member.username,
                        }),
                      )
                    }
                    onRemove={requestRemove}
                  />
                </li>
              );
            }

            if (reviewStatus === 'writable') {
              return (
                <li key={member.userId} className="w-full lg:w-auto">
                  <ProjectMemberChip
                    name={member.username}
                    profileImageUrl={member.profileImageUrl}
                    state="writable"
                    onWriteReview={() =>
                      router.push(
                        buildReviewWriteUrl({
                          projectId,
                          revieweeId: member.userId,
                          revieweeName: member.username,
                        }),
                      )
                    }
                  />
                </li>
              );
            }

            if (canRemove) {
              return (
                <li key={member.userId} className="w-full lg:w-auto">
                  <ProjectMemberChip
                    name={member.username}
                    profileImageUrl={member.profileImageUrl}
                    state={reviewStatus}
                    removable
                    onRemove={requestRemove}
                  />
                </li>
              );
            }

            return (
              <li key={member.userId} className="w-full lg:w-auto">
                <ProjectMemberChip
                  name={member.username}
                  profileImageUrl={member.profileImageUrl}
                  state={reviewStatus}
                />
              </li>
            );
          })}
        </ul>
      </SectionInfoRow>

      {projectStatus === 'IN_PROGRESS' ? (
        <p className="bg-surface-gray-subtle text-text-subtle text-detail-sm rounded-lg px-4 py-3 text-center">
          팀원이 모두 참여했다면 확정을 눌러주세요
        </p>
      ) : null}

      <ConfirmationDialog
        open={pendingRemove !== null}
        title="팀원 내보내기"
        description={
          pendingRemove ? (
            <>
              <p>{pendingRemove.username}님을 목록에서 삭제할까요?</p>
              <p>삭제된 팀원은 되돌릴 수 없습니다.</p>
            </>
          ) : null
        }
        confirmText="내보내기"
        cancelText="취소"
        onOpenChange={closeRemoveDialog}
        onConfirm={handleConfirmRemove}
        isConfirming={isPending}
        errorMessage={removeError ?? undefined}
      />
    </div>
  );
};
