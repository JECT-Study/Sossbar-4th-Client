import Image from 'next/image';

import { PageContainer } from '@/shared/components/page-container';

import { HomeReveal, HomeRevealGroup, HomeRevealItem } from './home-reveal';
import { HomeSectionHeader } from './home-section-header';

const FEATURES = [
  {
    title: '프로필 생성 및 관리',
    description: '프로필을 등록하고 받은 협업 후기와 소프트스킬 태그 및 데이터를 한 눈에 볼 수 있습니다.',
    imageSrc: '/home-features-search.svg',
  },
  {
    title: '사실 기반 후기 작성',
    description: '실제로 협업했던 동료들의 후기를 받아 신뢰성이 높습니다.',
    imageSrc: '/home-features-target.svg',
  },
  {
    title: '소프트 스킬 스펙트럼',
    description: '원칙 vs 혁신, 유연함 vs 계획 등 협업 스타일을 다각도로 시각화합니다.',
    imageSrc: '/home-features-spectrum.svg',
  },
  {
    title: '프로필 외부 공유',
    description: '자체 URL을 생성하여 프로필을 쉽게 공유가 가능하고 커리어에 활용 할 수 있습니다.',
    imageSrc: '/home-features-share.svg',
  },
] as const;

export const HomeFeaturesSection = () => {
  return (
    <section className="relative overflow-hidden bg-white py-16 lg:h-[800px] lg:py-0">
      <div
        aria-hidden
        className="pointer-events-none absolute top-[151px] left-1/2 hidden h-[1026px] w-[min(3328px,200vw)] -translate-x-1/2 sm:block"
      >
        <Image src="/home-renewal/features-background.svg" alt="" fill className="object-cover" sizes="200vw" />
      </div>

      <PageContainer className="relative z-10 flex h-full flex-col items-center justify-center">
        <HomeReveal className="w-full">
          <HomeSectionHeader
            badge="주요 기능"
            heading={
              <>
                보이지 않던 협업 역량을
                <br className="lg:hidden" /> 데이터로!
              </>
            }
            description="스펙, 스킬은 포트폴리오나 깃허브로 증명할 수 있지만 소통 방식과 책임감과 같은 소프트스킬은 증명이 어려워 데이터로 시각화하고자 했어요."
          />
        </HomeReveal>

        <HomeRevealGroup className="gap-margin-l mt-10 grid w-full grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
          {FEATURES.map((feature) => (
            <HomeRevealItem key={feature.title}>
              <article className="border-divider-1 bg-surface-white flex h-full flex-col gap-2 rounded-2xl border p-4 shadow-[0px_8px_12px_rgba(0,0,0,0.1)] lg:shadow-none">
                <div className="bg-primary-50 flex size-10 items-center justify-center rounded-full p-2">
                  <Image src={feature.imageSrc} alt="" width={24} height={24} className="size-6" />
                </div>
                <h3 className="text-text-basic text-heading-sm font-bold">{feature.title}</h3>
                <p className="text-text-subtle text-body-sm leading-[1.5] lg:min-h-[86px]">{feature.description}</p>
              </article>
            </HomeRevealItem>
          ))}
        </HomeRevealGroup>
      </PageContainer>
    </section>
  );
};
