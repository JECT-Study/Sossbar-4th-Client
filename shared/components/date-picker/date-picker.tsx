'use client';

import { AnimatePresence } from 'motion/react';
import { Dialog, Popover as PopoverPrimitive } from 'radix-ui';
import { useSyncExternalStore } from 'react';

import { ArrowLeftIcon, ArrowRightIcon, CalendarIcon } from '@/shared/assets/icons';
import { DialogAnimatedOverlay } from '@/shared/components/dialog';
import { cn } from '@/shared/lib/cn';

import { useDatePicker } from './use-date-picker';

const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'] as const;
const LG_MEDIA_QUERY = '(min-width: 1024px)';

const subscribeLg = (onStoreChange: () => void) => {
  const mediaQuery = window.matchMedia(LG_MEDIA_QUERY);
  mediaQuery.addEventListener('change', onStoreChange);
  return () => mediaQuery.removeEventListener('change', onStoreChange);
};

const getLgSnapshot = () => window.matchMedia(LG_MEDIA_QUERY).matches;
const getLgServerSnapshot = () => false;

const useIsLg = () => useSyncExternalStore(subscribeLg, getLgSnapshot, getLgServerSnapshot);

interface Props {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  onBlur?: () => void;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  className?: string;
}

type CalendarPanelProps = {
  monthLabel: string;
  weeks: ReturnType<typeof useDatePicker>['weeks'];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelect: (date: Date) => void;
};

const CalendarPanel = ({ monthLabel, weeks, onPrevMonth, onNextMonth, onSelect }: CalendarPanelProps) => (
  <>
    <div className="border-border-gray-light flex h-22 shrink-0 items-center justify-between border-b px-4">
      <button
        type="button"
        aria-label="이전 달"
        onClick={onPrevMonth}
        className="text-text-basic flex size-6 shrink-0 items-center justify-center outline-none hover:cursor-pointer"
      >
        <ArrowLeftIcon aria-hidden className="size-6" />
      </button>
      <p className="text-heading-sm text-text-basic flex-1 text-center font-bold">{monthLabel}</p>
      <button
        type="button"
        aria-label="다음 달"
        onClick={onNextMonth}
        className="text-text-basic flex size-6 shrink-0 items-center justify-center outline-none hover:cursor-pointer"
      >
        <ArrowRightIcon aria-hidden className="size-6" />
      </button>
    </div>

    <div className="border-divider-gray-light flex h-8 shrink-0 items-center border-b px-4">
      {WEEKDAY_LABELS.map((label) => (
        <span key={label} className="text-body-sm text-text-basic flex flex-1 items-center justify-center font-medium">
          {label}
        </span>
      ))}
    </div>

    <div className="flex flex-col gap-1 px-4 py-1 pb-3">
      {weeks.map((week) => (
        <div key={week[0].date.toISOString()} className="flex items-center">
          {week.map((cell) => (
            <button
              key={cell.date.toISOString()}
              type="button"
              onClick={() => onSelect(cell.date)}
              className="flex h-10 flex-1 items-center justify-center outline-none"
            >
              <span
                className={cn(
                  'text-body-base hover:bg-button-tertiary-fill-hover active:bg-button-tertiary-fill-pressed flex h-10 w-full items-center justify-center rounded-md',
                  cell.isSelected && 'bg-element-primary text-text-basic-inverse hover:bg-element-primary',
                  !cell.isSelected && (cell.isCurrentMonth ? 'text-text-subtle' : 'text-text-disabled'),
                )}
              >
                {cell.day}
              </span>
            </button>
          ))}
        </div>
      ))}
    </div>
  </>
);

type TriggerButtonProps = {
  displayDate: string | null;
  placeholder: string;
  disabled?: boolean;
  error: boolean;
  className?: string;
  onBlur?: () => void;
};

const TriggerButton = ({ displayDate, placeholder, disabled, error, className, onBlur }: TriggerButtonProps) => (
  <button
    type="button"
    disabled={disabled}
    onBlur={onBlur}
    aria-invalid={error || undefined}
    className={cn(
      'bg-surface-white border-input-border data-[state=open]:border-border-primary data-[state=open]:ring-border-primary flex w-full items-center justify-between gap-2 rounded-md border px-4 py-3 outline-none disabled:cursor-not-allowed data-[state=open]:ring-2 data-[state=open]:ring-inset',
      error &&
        'border-border-error ring-border-error data-[state=open]:border-border-error data-[state=open]:ring-border-error ring-2 ring-inset',
      className,
    )}
  >
    <span
      className={cn(
        'text-body-sm min-w-0 flex-1 text-left',
        displayDate !== null ? 'text-text-basic' : 'text-text-disabled',
      )}
    >
      {displayDate ?? placeholder}
    </span>
    <CalendarIcon aria-hidden className="text-text-basic size-5 shrink-0" />
  </button>
);

export const DatePicker = ({
  value,
  defaultValue,
  onChange,
  onBlur,
  onOpenChange,
  placeholder = '날짜를 선택해주세요',
  disabled,
  error = false,
  className,
}: Props) => {
  const isLg = useIsLg();
  const { open, handleOpenChange, handleSelect, goToPrevMonth, goToNextMonth, displayDate, monthLabel, weeks } =
    useDatePicker({ value, defaultValue, onChange });

  const handleRootOpenChange = (next: boolean) => {
    handleOpenChange(next);
    onOpenChange?.(next);
  };

  const calendarProps: CalendarPanelProps = {
    monthLabel,
    weeks,
    onPrevMonth: goToPrevMonth,
    onNextMonth: goToNextMonth,
    onSelect: handleSelect,
  };

  const triggerProps: TriggerButtonProps = {
    displayDate,
    placeholder,
    disabled,
    error,
    className,
    onBlur,
  };

  if (isLg) {
    return (
      <PopoverPrimitive.Root open={open} onOpenChange={handleRootOpenChange}>
        <PopoverPrimitive.Trigger asChild>
          <TriggerButton {...triggerProps} />
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            side="bottom"
            align="start"
            sideOffset={4}
            avoidCollisions={false}
            className="bg-surface-white z-[60] flex w-90 max-w-[calc(100vw-32px)] flex-col rounded-2xl shadow-[0px_4px_16px_rgba(96,96,96,0.3)]"
          >
            <CalendarPanel {...calendarProps} />
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleRootOpenChange}>
      <Dialog.Trigger asChild>
        <TriggerButton {...triggerProps} />
      </Dialog.Trigger>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <DialogAnimatedOverlay />
            <Dialog.Content
              aria-label="날짜 선택"
              className="bg-surface-white fixed inset-x-0 bottom-0 z-50 flex w-full flex-col rounded-t-2xl shadow-[0px_4px_16px_rgba(96,96,96,0.3)] outline-none"
            >
              <CalendarPanel {...calendarProps} />
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
};
