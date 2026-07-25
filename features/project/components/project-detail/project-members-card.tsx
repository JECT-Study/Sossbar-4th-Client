'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/button';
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

export const ProjectMembersCard = ({ projectId, members, projectStatus, isLeader, myUserId }: Props) => {
  const [isEditing, setIsEditing] = useState(false);

  // 팀 확정 후에는 수정 불가. 방장에게는 disabled 수정 버튼을 노출한다 (Figma).
  const isEditable = isLeader && projectStatus === 'IN_PROGRESS';
  const showEditAction = isLeader && (projectStatus === 'IN_PROGRESS' || projectStatus === 'COMPLETED');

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
      disabled={!isEditable}
      onClick={() => setIsEditing(true)}
      className={isEditable ? 'border-border-gray-dark text-text-subtle border' : undefined}
    >
      수정
    </Button>
  );

  return (
    <SectionCard title="팀원 정보" action={action}>
      {isEditing ? (
        <ProjectMembersEditFields
          projectId={projectId}
          members={members}
          myUserId={myUserId}
          projectStatus={projectStatus}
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
}

const ProjectMembersEditFields = ({ projectId, members, myUserId, projectStatus }: EditFieldsProps) => {
  const router = useRouter();
  const { mutate: deleteMember, isPending } = useDeleteProjectMember(projectId);

  const handleRemove = (userId: number) => {
    if (isPending) {
      return;
    }
    deleteMember(userId);
  };

  return (
    <div className="flex flex-col gap-4">
      <SectionInfoRow label="참여한 팀원" align="start">
        <ul className="flex w-full flex-col gap-2 lg:flex-row lg:flex-wrap">
          {members.map((member) => {
            const reviewStatus = getMemberReviewStatus(member, myUserId);
            const canRemove = member.userId !== myUserId;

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
                    onRemove={() => handleRemove(member.userId)}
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
                    onRemove={() => handleRemove(member.userId)}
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
