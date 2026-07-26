# 프로젝트 상세(후기 요청 링크 관리) 모바일 반응형 구현 계획

- **대상 Figma**: file `krqlFDbUbzFLChlbq6Pdbo` / 초기 `5570:37543`, 수정 상태 `5570:38647`
- **대상 라우트**: `app/(protected)/projects/[id]/page.tsx` → `ProjectDetailPageContent`
- **성격**: 신규 기능이 아니라 **기존 데스크톱 UI의 반응형 대응**. 새 컴포넌트·훅·API·타입을 만들지 않는다.

---

## 도메인 배치

- **결정: 기존 `features/project/` 내부 파일만 수정. 신규 파일 0개, `shared/` 승격 0개.**
- 근거:
  - 프로젝트 상세 화면은 이미 `features/project/components/project-detail/` (Layer 1, project 도메인)에 완성되어 있다. 요구사항은 레이아웃 반응형 대응이므로 도메인 이동·추가가 필요 없다.
  - `SectionCard` / `SectionInfoRow` / `Button` / `DatePicker` / `TextField` / `FileInput` 은 이미 `shared/`에 있고 mobile-first + `lg:` 규칙을 갖고 있다. **재사용만 하고 수정하지 않는다.**
  - `ProjectMemberChip`은 `project-members-card.tsx` **한 곳에서만** 사용된다(grep 확인). project 도메인 전용 UI이므로 `shared/` 승격 대상 아님 — 그대로 `features/project/components/`에서 반응형 클래스만 조정한다.
  - 새 추상화(`useMediaQuery`, 모바일 전용 컴포넌트 분기 등)는 만들지 않는다. YAGNI + "코드 변경 최소화" 요구.

### 코드베이스에서 확인한 반응형 컨벤션 (반드시 따를 것)

| 항목                           | 컨벤션                                             | 근거 파일                                                              |
| ------------------------------ | -------------------------------------------------- | ---------------------------------------------------------------------- |
| 브레이크포인트                 | mobile-first 기본값 + `lg:` 로 데스크톱 오버라이드 | `section-card.tsx`, `section-info-row.tsx`, `project-hero-section.tsx` |
| 페이지 상단 여백               | `mt-8`(또는 `pt-8`) → `lg:mt-15.5`                 | `projects-page-content.tsx:24`                                         |
| 모바일 전체폭 버튼             | `h-11 w-full justify-center lg:h-auto lg:w-auto`   | `projects-page-content.tsx:36`                                         |
| 모바일 전용/데스크톱 전용 노출 | `lg:hidden` / `hidden lg:block`                    | `project-list-section.tsx:77,87`, `project-hero-section.tsx:51`        |
| 클래스 병합                    | 반드시 `cn()` (`shared/lib/cn.ts`)                 | 전역 규칙                                                              |
| 헤더                           | `sticky`(fixed 아님) → 별도 offset 불필요          | `shared/components/header/header.tsx:15`                               |

> `SectionCard`는 이미 `rounded-xl border p-5 lg:rounded-2xl lg:p-8`, `SectionInfoRow`는 이미 `flex-col gap-2 lg:flex-row lg:gap-[60px]`다.
> 즉 **카드 패딩(20px = `p-5`)·라운드·라벨 상단 배치·저장/취소 액션 행은 이미 Figma 모바일과 일치한다. 두 파일은 건드리지 않는다.**
> (요구사항에 적힌 "카드 패딩 16px"은 Figma 노드 실측값이 `padding-l = 20px`이므로 기존 `p-5`를 유지한다.)

---

## 수정 파일 목록

| #   | 경로                                                                         | 변경 성격                 | 변경 요지                                                                                        |
| --- | ---------------------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------ |
| 1   | `features/project/components/project-detail/project-detail-heading.tsx`      | 구조 + 클래스             | 모바일: 뒤로가기 아이콘 + 20px 제목 한 줄, 설명문 숨김, 액션 버튼 2열 전체폭. 데스크톱 현행 유지 |
| 2   | `features/project/components/project-detail/project-info-card.tsx`           | 클래스만                  | 인증 이미지 80px, 날짜 구분자 모바일 숨김, URL 행 모바일 1열, 이미지 편집 행 gap 축소            |
| 3   | `features/project/components/project-detail/project-members-card.tsx`        | 클래스만                  | 팀원 리스트 모바일 세로 1열 (`flex-col` → `lg:flex-row lg:flex-wrap`), 조회/편집 두 곳           |
| 4   | `features/project/components/project-member-chip.tsx`                        | 클래스만                  | 모바일 전체폭 40px row, 이름 truncate, 액션 우측 정렬(`ml-auto`)                                 |
| 5   | `features/project/components/project-detail/project-detail-page-content.tsx` | 클래스만                  | 카드 간 간격 `gap-6 lg:gap-8`, 상태 메시지 상단 여백 `mt-8 lg:mt-15.5`                           |
| 6   | `features/project/components/project-detail-page.skeleton.tsx`               | 클래스만 · **선택(권장)** | 스켈레톤을 1~5의 반응형 형태와 동기화                                                            |

**생성 파일: 없음. 삭제 파일: 없음. `index.ts` 변경: 없음. 타입/스키마/API/훅 변경: 없음.**

---

## 구현 순서

의존성상 타입·API·훅 변경이 없으므로 **화면 위 → 아래 순서(레이아웃 영향 큰 것부터)** 로 진행한다.

### 1. `project-detail-heading.tsx` — 상단 헤딩 + 액션 버튼

**추가 import** (import order 규칙: external `next/link` → internal `@/shared/...`)

```ts
import Link from 'next/link';

import { ArrowLeftIcon, CopyIcon, RoundCheckIcon } from '@/shared/assets/icons';
```

**변경 상세**

| 대상                      | 현재                                                                                  | 변경 후                                                                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `<header>`                | `border-border-gray-light flex items-end justify-between border-b-[3px] pt-15.5 pb-8` | `border-border-gray-light flex flex-col gap-5 pt-8 lg:flex-row lg:items-end lg:justify-between lg:border-b-[3px] lg:pt-15.5 lg:pb-8` |
| 제목 래퍼 `<div>`         | `flex flex-col gap-2`                                                                 | `flex items-center gap-1 lg:flex-col lg:items-start lg:gap-2`                                                                        |
| `<h1>`                    | `text-heading-lg text-text-basic font-bold`                                           | `text-heading-sm lg:text-heading-lg text-text-basic font-bold`                                                                       |
| 설명 `<p>`                | `text-body-base text-text-subtle`                                                     | `text-body-base text-text-subtle hidden lg:block`                                                                                    |
| 버튼 그룹 `<div>`         | `flex items-center gap-2`                                                             | `grid grid-cols-2 gap-2 lg:flex lg:items-center`                                                                                     |
| 툴팁 래퍼 `<div>`         | `relative inline-flex`                                                                | `relative flex w-full lg:inline-flex lg:w-auto`                                                                                      |
| `초대 링크 복사` Button   | className 없음                                                                        | `className="h-11 w-full justify-center lg:h-auto lg:w-auto"`                                                                         |
| `우리 팀 확정하기` Button | className 없음                                                                        | `className="h-11 w-full justify-center lg:h-auto lg:w-auto"`                                                                         |

**`<h1>` 앞에 삽입할 모바일 뒤로가기** (Figma: 24px 아이콘, 제목과 gap 4px)

```tsx
<Link
  href="/projects"
  aria-label="프로젝트 관리로 돌아가기"
  className="text-text-basic -ml-1 flex size-6 shrink-0 items-center justify-center lg:hidden"
>
  <ArrowLeftIcon aria-hidden className="size-6" />
</Link>
```

- 경로는 리터럴 `'/projects'`를 쓴다. `ROUTES`에 프로젝트 목록 상수가 없고, `header-main-nav.tsx` / `header-mobile-menu.tsx`도 리터럴을 사용한다. **`ROUTES`에 상수를 새로 추가하지 않는다**(변경 최소화).
- `router.back()` 대신 `Link`: 후기 작성 페이지 등 외부 유입 시에도 목적지가 결정적이며, `project-hero-section.tsx:47-55`의 기존 뒤로가기 패턴(Link + `ArrowLeftIcon` + `lg:hidden`)과 일치한다.
- 액션 버튼 그룹은 `isLeader && isInProgress` 조건 안에 그대로 둔다. **표시 조건 로직은 손대지 않는다.**
- 모바일 `pb`를 없애고 `lg:pb-8`로 옮기는 이유: 카드와의 간격은 부모 `PageContainer`의 `gap-6`(24px)이 담당한다(#5).

### 2. `project-info-card.tsx` — 프로젝트 정보 카드 (조회/편집 공통)

| 위치                                | 현재                                           | 변경 후                                                       |
| ----------------------------------- | ---------------------------------------------- | ------------------------------------------------------------- |
| `ProjectInfoViewFields` 이미지 래퍼 | `relative size-25 overflow-hidden rounded-2xl` | `relative size-20 overflow-hidden rounded-2xl lg:size-25`     |
| 같은 `<Image>`                      | `sizes="100px"`                                | `sizes="(min-width: 1024px) 100px, 80px"`                     |
| 날짜 구분자 `<span>-</span>`        | `text-text-subtle text-body-base`              | `text-text-subtle text-body-base hidden lg:inline`            |
| URL 편집 그리드                     | `grid grid-cols-[1fr_120px] items-start gap-2` | `grid grid-cols-1 items-start gap-2 lg:grid-cols-[1fr_120px]` |
| `ProjectImageEditField` 래퍼        | `flex items-start gap-6`                       | `flex items-start gap-4 lg:gap-6`                             |
| `ProjectImageEditField` `<img>`     | `size-25 shrink-0 rounded-2xl object-cover`    | `size-20 shrink-0 rounded-2xl object-cover lg:size-25`        |

- 날짜 필드의 `flex items-center gap-2` + `DatePicker`(이미 `w-full`)는 **그대로 두면 모바일에서 2열이 된다.** Figma 모바일에도 `-` 구분자가 없으므로 구분자만 숨겨 폭을 확보한다(390px 화면 기준 각 ~150px 확보).
- 폼 필드 자체(`TextField`, `DatePicker`, `FileInput`, `Select`, `Controller` 배선, `PROJECT_INFO_EDIT_FORM_ID`, `useUpdateProjectModal`)는 **일절 수정하지 않는다.**
- 라벨이 모바일에서 입력 위로 올라가는 동작은 `SectionInfoRow`가 이미 처리한다(추가 작업 없음).

### 3. `project-members-card.tsx` — 팀원 리스트 세로 스택

- `ProjectMembersViewFields`의 `<ul className="flex flex-wrap gap-2">` → `<ul className="flex flex-col gap-2 lg:flex-row lg:flex-wrap">`
- `ProjectMembersEditFields`의 동일한 `<ul>` → 같은 클래스로 변경
- 그 외 변경 없음. 특히 다음 로직은 **유지**한다:
  - `isEditable = isLeader && projectStatus === 'IN_PROGRESS'`
  - 편집 모드에서 후기 버튼을 숨기고 본인/타 팀원을 `state="self"` + `removable`로 렌더하는 현행 정책
  - `IN_PROGRESS`일 때만 노출되는 `* 팀원이 모두 참여했다면 확정을 눌러주세요` 안내 (Figma 모바일에도 동일하게 존재)

### 4. `project-member-chip.tsx` — 모바일 전체폭 row

| 대상                      | 현재                                                                                              | 변경 후                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 루트 `<div>` (cn 첫 인자) | `border-border-disabled bg-surface-white inline-flex h-12.25 items-center rounded-md border px-2` | `border-border-disabled bg-surface-white flex h-10 w-full items-center rounded-md border px-2 lg:inline-flex lg:h-12.25 lg:w-auto` |
| 이름 `<span>`             | `text-body-base text-text-subtle font-medium`                                                     | `text-body-sm lg:text-body-base text-text-subtle min-w-0 truncate font-medium`                                                     |
| 후기 `<Button>`           | `ml-3 self-center`                                                                                | `ml-auto h-8 shrink-0 self-center px-2 text-body-xs lg:ml-3 lg:h-auto lg:px-4 lg:text-body-sm`                                     |
| 삭제 `<IconButton>`       | `text-icon-gray`                                                                                  | `text-icon-gray shrink-0`                                                                                                          |

- 모바일 40px(`h-10`) row 안에 `size="small"`(px-4 py-2, ≈37px) 버튼이 들어가면 여백이 없다. Figma 모바일 스펙(h 32px, px 8px, 12px 텍스트)에 맞춰 `h-8 px-2 text-body-xs`로 축소하고 `lg:`에서 기존 값으로 복원한다. `cn()`(twMerge)이 CVA 기본값을 덮으므로 안전하다.
- `ml-auto`로 액션을 오른쪽 끝에 붙인다(`justify-between`은 아바타/이름 사이가 벌어져 부적합).
- Props 인터페이스(`ProjectMemberChipProps`, `state`, `removable` 판별 유니온)는 **변경 없음.**
- 버튼 라벨은 기존 `후기 작성` / `작성 완료`를 유지한다(Figma는 `후기 남기기`). 문구 변경은 본 작업 범위 밖 — 아래 "의도적 미구현" 참고.

### 5. `project-detail-page-content.tsx` — 페이지 간격

| 대상                                     | 현재                        | 변경 후                              |
| ---------------------------------------- | --------------------------- | ------------------------------------ |
| 본문 `PageContainer`                     | `mb-20 flex flex-col gap-8` | `mb-20 flex flex-col gap-6 lg:gap-8` |
| 로딩/에러/미로그인 `PageContainer` (3곳) | `mt-15.5`                   | `mt-8 lg:mt-15.5`                    |

- 데이터 로딩·권한 판정 로직(`useProject`, `useMyProfile`, `isLeader` 계산)과 컴포넌트 조합은 **변경 없음.**

### 6. `project-detail-page.skeleton.tsx` — 선택(권장)

1~5 적용 후에도 스켈레톤은 데스크톱 전용 클래스(`p-8`, `gap-[60px]`, `w-30` 라벨, `size-25`)만 갖고 있어 모바일에서 좁게 눌린다(기존 이슈). 최소 클래스만 동기화한다.

| 대상                        | 변경 후                                                                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `PageContainer`             | `mb-20 flex flex-col gap-6 lg:gap-8`                                                                                                 |
| `<header>`                  | `border-border-gray-light flex flex-col gap-5 pt-8 lg:flex-row lg:items-end lg:justify-between lg:border-b-[3px] lg:pt-15.5 lg:pb-8` |
| 제목 bar                    | `bg-action-gray-light h-7 w-32 animate-pulse rounded-md lg:h-9 lg:w-40`                                                              |
| 설명 bar                    | `... hidden lg:block`                                                                                                                |
| `SectionCardSkeleton` 루트  | `border-border-gray bg-surface-white flex justify-between rounded-xl border p-5 lg:rounded-2xl lg:p-8`                               |
| `SectionCardSkeleton` 내부  | `flex flex-1 flex-col gap-6 lg:gap-8`                                                                                                |
| `InfoRowSkeleton` 루트      | `flex flex-col gap-2 lg:flex-row lg:gap-[60px]` (+ align 분기 유지)                                                                  |
| `InfoRowSkeleton` 라벨 래퍼 | `lg:w-30 lg:shrink-0`                                                                                                                |
| `INFO_ROWS` image value     | `bg-action-gray-light size-20 animate-pulse rounded-2xl lg:size-25`                                                                  |
| 팀원 chip 컨테이너          | `flex min-w-0 flex-1 flex-col gap-2 lg:flex-row lg:flex-wrap`                                                                        |
| 팀원 chip                   | `bg-action-gray-light h-10 w-full animate-pulse rounded-md lg:h-12.25 lg:w-40`                                                       |

> 절대 최소 변경만 원한다면 이 단계는 생략 가능하다. 생략 시에도 1~5는 완결적으로 동작한다.

---

## 의도적 미구현 (Figma와의 의식적 차이)

implementer는 아래 항목을 **구현하지 않는다.** 임의로 추가하면 범위 위반이다.

| Figma 요소                                              | 미구현 사유                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| URL 행의 휴지통(삭제) 버튼 + `URL 추가` 버튼 (다중 URL) | `ProjectResponse` / `ProjectRequest`가 `projectUrl: string` + `projectUrlType: 'LINK'` 단일 필드다(`project.types.ts:43-44,125-126`). 다중 URL은 타입·Zod 스키마·API·서버 계약 변경을 요구하는 **기능 확장**이며 "코드 변경 최소화"와 정면 충돌한다. 현행 `TextField` + URL 유형 `Select` 구성을 모바일에서 1열로 쌓는 데서 그친다. |
| 편집 모드에서 `후기 남기기` 버튼과 삭제 X를 동시 노출   | `project-members-card.tsx:143`에 "편집 모드에서는 후기 작성/작성 완료 버튼을 노출하지 않는다"는 명시적 정책이 주석과 함께 존재한다. 기존 로직 재사용 지시에 따라 정책을 유지한다.                                                                                                                                                   |
| GNB(로고/벨/햄버거), 알림 배지                          | `shared/components/header/`가 이미 담당하는 전역 영역. 상세 화면 범위 밖.                                                                                                                                                                                                                                                           |
| 버튼 문구 `후기 남기기`, 라벨 `협업 인증 사진 첨부`     | 기존 문구(`후기 작성`, `협업 인증 사진`)가 데스크톱과 공유된다. 문구 변경은 반응형 작업과 무관한 별건.                                                                                                                                                                                                                              |
| `p-4`(16px) 카드 패딩                                   | Figma 노드 실측 `padding-l = 20px`이고 `SectionCard`가 이미 `p-5`다. `shared/` 수정을 유발하지 않기 위해 유지.                                                                                                                                                                                                                      |

---

## 검증 계획

### A. 정적 검증 (필수, 순서대로)

```bash
pnpm lint            # ESLint — import order, no-default-export, type import, no-any/no-console
npx tsc --noEmit     # 타입 검증 (별도 script 없음)
pnpm format          # Prettier (single quote, 120 print width)
pnpm build           # Next.js 프로덕션 빌드
```

**규칙 체크리스트**

- [ ] 새 default export 없음 (Next.js page/layout 외 금지)
- [ ] 추가 컴포넌트는 화살표 함수 (본 계획에는 신규 컴포넌트 없음)
- [ ] `import type { ... }` 사용, import 순서 builtin → external → internal → type
- [ ] `clsx` / `twMerge` 직접 사용 없음 — `cn()`만
- [ ] `any` / `console` 없음
- [ ] `features/project` → 상위 레이어(review 등) 역방향 import 추가 없음. `project-detail-page-content.tsx`의 기존 `features/review/...` import는 손대지 않는다.
- [ ] `shared/` 파일(`section-card.tsx`, `section-info-row.tsx`, `button.tsx`, `page-container.tsx` 등) 미변경 — `git status`로 확인

### B. 시각 검증 (`pnpm dev`, 방장 계정 + `IN_PROGRESS` 프로젝트)

경로: `/projects/{projectId}`

| 뷰포트                            | 확인 항목                                                                                                                                                                                           |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 390px (Figma 기준)                | 뒤로가기+`프로젝트 상세` 한 줄, 설명문 미노출, 두 버튼이 2열 44px 전체폭, 카드 간 24px, 인증 이미지 80px, 팀원 row 1열·40px·이름 truncate·액션 우측, `* 팀원이 모두 참여했다면…` 안내 노출          |
| 390px / 수정 클릭 (프로젝트 정보) | 카드 헤더에 취소·저장이 잘리지 않고 표시, 라벨이 입력 위, 날짜 2열(구분자 없음)에서 텍스트 미절단, 이미지 80px + 업로드 버튼·가이드 문구 미넘침, URL 입력과 URL 유형이 1열로 쌓임, 가로 스크롤 없음 |
| 390px / 수정 클릭 (팀원 정보)     | 각 팀원 row 우측 삭제 X 노출, 삭제 시 `useDeleteProjectMember` 동작, 취소·저장으로 편집 종료                                                                                                        |
| 768px                             | 레이아웃 붕괴·가로 스크롤 없음 (`lg` 미적용 구간)                                                                                                                                                   |
| 1280px                            | **데스크톱 UI가 변경 전과 픽셀 동일** — 헤딩 `pt-15.5`/`border-b-[3px]`/설명문, 버튼 우측 정렬 auto 폭, 팀원 chip `h-12.25` 인라인 wrap, 이미지 100px, URL 2열 그리드                               |

### C. 회귀 확인

- [ ] 초대 링크 복사 → `CopyFeedbackTooltip`이 모바일 전체폭 버튼 위에서도 잘리지 않는지
- [ ] `우리 팀 확정하기` → `useConfirmProjectMembers` 성공 후 수정 버튼이 사라지는지(`projectStatus !== 'IN_PROGRESS'`)
- [ ] 후기 작성 이동(`buildReviewWriteUrl`) 정상, 복귀 시 `ReviewSubmittedToast` 노출
- [ ] `COMPLETED` 프로젝트: 액션 버튼·수정 버튼 모두 미노출
- [ ] 일반 팀원(비방장) 계정: 헤딩 액션 영역 미노출 시 모바일 레이아웃 깨짐 없음(뒤로가기+제목만)
- [ ] 팀원 0~1명 / 이름이 매우 긴 케이스에서 truncate 동작
- [ ] SSR 스켈레톤(#6 적용 시) 모바일 확인

---

## 참고할 기존 파일

| 파일                                                          | 참조 목적                                                                                   |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `features/project/components/projects-page-content.tsx:24-40` | 모바일 헤딩(`mt-8 lg:mt-15.5`)과 전체폭 버튼(`h-11 w-full … lg:h-auto lg:w-auto`) 정본 패턴 |
| `features/project/components/project-hero-section.tsx:38-56`  | 모바일 뒤로가기 Link + `lg:hidden`, 반응형 타이포(`text-body-lg lg:text-heading-lg`)        |
| `features/project/components/project-list-section.tsx:77-119` | `lg:hidden` / `hidden lg:block` 로 모바일·데스크톱 UI를 나누는 기존 방식                    |
| `shared/components/section-card/section-card.tsx`             | 카드 패딩·라운드가 이미 반응형임을 확인(수정 금지)                                          |
| `shared/components/section-card/section-info-row.tsx`         | 라벨-값이 모바일에서 자동 세로 배치됨을 확인(수정 금지)                                     |
| `shared/components/button/button.tsx`                         | CVA size 토큰(`small`/`medium`) 기본값과 `cn()` 오버라이드 가능 범위                        |
| `shared/components/button/icon-button.tsx`                    | 삭제 X 버튼 실제 크기(h-8 w-9)가 40px row에 들어가는지 판단 근거                            |
| `styles/typography.css`                                       | `text-heading-sm`=20px(모바일 제목), `text-body-xs`=12px, `text-body-sm`=14px               |
