'use client';

import type { ComponentPropsWithRef } from 'react';

import { Avatar } from 'radix-ui';

import { EditIcon, XIcon } from '@/shared/assets/icons';
import { Button, IconButton } from '@/shared/components/button';
import { cn } from '@/shared/lib/cn';

const DEFAULT_PROFILE_SRC = '/default-profile.png';

export type ProjectMemberChipState = 'writable' | 'completed' | 'self';

interface BaseProjectMemberChipProps extends ComponentPropsWithRef<'div'> {
  name: string;
  profileImageUrl?: string | null;
}

type ReviewActionProps =
  | {
      state?: 'writable';
      onWriteReview: () => void;
    }
  | {
      state: 'completed' | 'self';
      onWriteReview?: never;
    };

type RemoveActionProps =
  | {
      removable: true;
      onRemove: () => void;
    }
  | {
      removable?: false;
      onRemove?: never;
    };

export type ProjectMemberChipProps = BaseProjectMemberChipProps & ReviewActionProps & RemoveActionProps;

export const ProjectMemberChip = ({
  className,
  name,
  onRemove,
  onWriteReview,
  profileImageUrl,
  removable,
  state,
  ...restProps
}: ProjectMemberChipProps) => {
  const showReviewButton = state !== 'self';
  const reviewCompleted = state === 'completed';
  const avatarSrc = profileImageUrl || DEFAULT_PROFILE_SRC;

  return (
    <div
      className={cn(
        // 모바일: Figma처럼 한 줄 full-width (아바타+이름 | 후기 버튼)
        'border-border-disabled bg-surface-white flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-md border px-2',
        'lg:inline-flex lg:h-12.25 lg:w-auto lg:justify-start',
        className,
      )}
      {...restProps}
    >
      <div className="flex min-w-0 flex-1 items-center lg:flex-none">
        <Avatar.Root className="bg-surface-gray-subtle mr-2 size-6 shrink-0 overflow-hidden rounded-full">
          <Avatar.Image src={avatarSrc} alt={`${name} 프로필 이미지`} />
          <Avatar.Fallback className="text-body-xs text-text-subtle flex h-full w-full items-center justify-center font-medium">
            {name.charAt(0)}
          </Avatar.Fallback>
        </Avatar.Root>
        <span className="text-detail-sm lg:text-body-base text-text-subtle truncate font-medium">{name}</span>
      </div>

      <div className="flex shrink-0 items-center">
        {showReviewButton ? (
          <Button
            type="button"
            variant="tertiary"
            size="small"
            disabled={reviewCompleted}
            leftIcon={<EditIcon aria-hidden className="size-4 shrink-0" />}
            className={cn(
              'text-detail-xs h-8 shrink-0 self-center px-2 lg:ml-3',
              !reviewCompleted && 'border-border-disabled border',
            )}
            onClick={onWriteReview}
          >
            {reviewCompleted ? '작성 완료' : '후기 남기기'}
          </Button>
        ) : null}

        {removable ? (
          <IconButton
            type="button"
            aria-label={`${name} 팀원 내보내기`}
            icon={<XIcon aria-hidden className="text-icon-gray-light" />}
            className="text-icon-gray size-7 shrink-0 bg-transparent"
            onClick={onRemove}
          />
        ) : null}
      </div>
    </div>
  );
};
