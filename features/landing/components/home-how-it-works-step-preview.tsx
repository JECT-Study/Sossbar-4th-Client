import Image from 'next/image';

import { cn } from '@/shared/lib/cn';

const PREVIEW_CARD_CLASS = 'relative h-[260px] w-full shrink-0 overflow-hidden lg:w-[352px]';

// Figma 5318:58977 / 58988 / 58999 — 352×260, object-cover, scale 1 (확대·회색 여백 없음)
const STEP_PREVIEW_CONFIG = {
  step1: {
    src: '/home-renewal/step1-project.png',
    cardClassName: 'rounded-md shadow-[0px_8px_24px_rgba(0,0,0,0.1)]',
  },
  step2: {
    src: '/home-renewal/step2-review.png',
    cardClassName: 'rounded-md shadow-[0px_8px_24px_rgba(0,0,0,0.1)]',
  },
  step3: {
    src: '/home-renewal/step3-profile.png',
    cardClassName: 'shadow-[0px_4px_16px_rgba(96,96,96,0.3)]',
  },
} as const;

type HomeHowItWorksStepPreviewProps = {
  variant: keyof typeof STEP_PREVIEW_CONFIG;
  title: string;
};

export const HomeHowItWorksStepPreview = ({ variant, title }: HomeHowItWorksStepPreviewProps) => {
  const { src, cardClassName } = STEP_PREVIEW_CONFIG[variant];

  return (
    <div className={cn(PREVIEW_CARD_CLASS, cardClassName)}>
      <Image
        src={src}
        alt={`${title} 화면 예시`}
        fill
        className="object-cover object-center"
        sizes="(max-width: 1024px) 100vw, 352px"
      />
    </div>
  );
};
