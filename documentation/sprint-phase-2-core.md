# Sprint — PedagoKit Phase 2 (core SDK)

**Branche** : `develop`  
**Dates** : 2026-12-07  
**Réf.** : [plan-convergence.md](plan-convergence.md)

## Objectif

Extraire en TDD les moteurs pédagogiques partagés dans `@pedagokit/sdk/core` (+ CLI parse).

## Checklist

- [x] `core/content` — SourceRef, CoursePoint, validateSourcedRecord, foldSearch, shortSourceLabel
- [x] `core/progress` — createProgressStore + StorageLike
- [x] `core/quiz` — buildQuizQuestion, quizSessionReducer
- [x] `core/schema` — labelLayout + exerciseReducer
- [x] `core/browse` — createBrowseStore
- [x] `cli` — parseCoursePoints, extractSection
- [x] Vitest vert (47 tests)
- [x] Composants React `ui/` + `ui.css` (AppShell, QuizView, InteractiveSchema, …)
- [x] Playground branché sur les composants réels
- [ ] Release `v0.1.0` + tarball
- [ ] Remote GitHub `naanouff/PedagoKit`
