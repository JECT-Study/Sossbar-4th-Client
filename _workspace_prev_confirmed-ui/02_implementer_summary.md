# Implementer Summary

## 변경 파일

- `features/project/components/project-detail/project-detail-heading.tsx`
- `features/project/components/project-detail/project-info-card.tsx`
- `features/project/components/project-detail/project-members-card.tsx`
- `features/project/components/project-detail/project-detail-page-content.tsx`
- `features/project/components/project-member-chip.tsx`

## 구현 내용

1. Heading: 모바일 뒤로가기(`/projects`) + 제목, 부제 숨김, 액션 버튼 2열 full-width / 데스크톱 기존 유지
2. Info: 인증 사진 80px(모바일), URL Link Select 제거 → trash 지우기, 날짜 `~`
3. Members: 모바일 full-width 세로 리스트, `후기 남기기` 문구, 수정 모드에서 후기 버튼+삭제 X 동시 노출
4. Page gap: 모바일 `gap-6`

## 검증

- eslint: PASS (기존 img warning만)
- tsc: PASS
