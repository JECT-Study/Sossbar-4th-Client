import Image from 'next/image';

import { cn } from '@/shared/lib/cn';

const PREVIEW_CARD_CLASS = 'relative h-[260px] w-full shrink-0 overflow-hidden lg:w-[352px]';

const STEP_PREVIEW_CONFIG = {
  step1: {
    src: '/landing_step_1.svg',
    scale: 1.32,
    cardClassName: 'rounded-md shadow-[0px_8px_24px_rgba(0,0,0,0.1)]',
  },
  step2: {
    src: '/landing_step_2.svg',
    scale: 1.28,
    cardClassName: 'rounded-md shadow-[0px_8px_24px_rgba(0,0,0,0.1)]',
  },
  // Figma 5318:58999 — 352×260, object-cover, scale 1 (확대·회색 여백 없음)
  step3: {
    src: '/home-renewal/step3-profile.png',
    scale: 1,
    cardClassName: 'shadow-[0px_4px_16px_rgba(96,96,96,0.3)]',
  },
} as const;

type HomeHowItWorksStepPreviewProps = {
  variant: keyof typeof STEP_PREVIEW_CONFIG;
  title: string;
};

export const HomeHowItWorksStepPreview = ({ variant, title }: HomeHowItWorksStepPreviewProps) => {
  const { src, scale, cardClassName } = STEP_PREVIEW_CONFIG[variant];

  return (
    <div className={cn(PREVIEW_CARD_CLASS, cardClassName)}>
      <Image
        src={src}
        alt={`${title} 화면 예시`}
        fill
        className="origin-center object-cover object-center"
        style={scale === 1 ? undefined : { transform: `scale(${scale})` }}
        sizes="(max-width: 1024px) 100vw, 352px"
      />
    </div>
  );
};
