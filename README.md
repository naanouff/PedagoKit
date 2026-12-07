# PedagoKit

Design System **éditorial épuré** et SDK pédagogique pour applications scolaires (QCM, fiches sourcées, schémas interactifs, progression, impression A4).

Consommé par **OrnithoDex** et **CoursHypologie** sans fusionner leurs contenus métiers.

## Stack

- TypeScript · Vite · React 19 · Tailwind CSS v4 · Vitest
- Package `@pedagokit/sdk` (tokens CSS, core, ui, cli — ui/core/cli enrichis en Phase 2)

## Développement

```bash
npm install
npm test
npm run dev      # playground → http://localhost:5177
npm run build
```

## Structure

```
packages/pedagokit/   # @pedagokit/sdk
apps/playground/      # catalogue Mobile / iPad / Print
rules/                # règles Cursor partagées
documentation/        # plans & journal
```

## Exports

```ts
import "@pedagokit/sdk/tokens.css";
import "@pedagokit/sdk/tailwind.css";
import "@pedagokit/sdk/print.css";
import "@pedagokit/sdk/ui.css";

import { buildQuizQuestion, createProgressStore } from "@pedagokit/sdk/core";
import { AppShell, QuizView, KnowledgeSheet } from "@pedagokit/sdk/ui";
```

## Gitflow

| Branche | Rôle |
|---------|------|
| `main` | Stable / releases |
| `develop` | Intégration |
| `feature/*` | Travail → PR vers `develop` |

## Documentation

- [Plan convergence](documentation/plan-convergence.md)
- [Sprint fondations](documentation/sprint-fondations.md)
- [Charte tokens](documentation/design-tokens.md)

## Licence

MIT
