# Charte tokens — PedagoKit

Identité **éditoriale épurée haute lisibilité**. Source de vérité CSS : [`packages/pedagokit/src/tokens.css`](../packages/pedagokit/src/tokens.css).

## Surfaces & encres

| Token | Valeur | Rôle |
|-------|--------|------|
| `--pk-bg` | `#F7F7F5` | Fond application |
| `--pk-surface` | `#FFFFFF` | Cartes / panneaux |
| `--pk-surface-muted` | `#EFECE6` | Surface secondaire |
| `--pk-ink` | `#18181B` | Texte principal |
| `--pk-muted` | `#57534E` | Texte secondaire |
| `--pk-border` | `#E2E0D8` | Filet 1 px |
| `--pk-border-strong` | `#18181B` | Bordure active |
| `--pk-shadow-sm` | `0 1px 2px rgba(24,24,27,0.06)` | Micro-ombre |

## Feedback & accent

| Token | Valeur |
|-------|--------|
| `--pk-ok` | `#15803D` |
| `--pk-ko` | `#B91C1C` |
| `--pk-warn` | `#B45309` |
| `--pk-accent` | `#334155` (surchargeable par app) |
| `--pk-cat-1` … `--pk-cat-8` | slots catégoriels |

## Typographie

| Rôle | Famille |
|------|---------|
| Display | Plus Jakarta Sans |
| Corps | Source Sans 3 |

## Ergonomie

- `--pk-tap: 48px`
- `--pk-radius: 12px` / `--pk-radius-sm: 8px`
- Focus `:focus-visible` 2 px ink
- `prefers-reduced-motion` respecté
- Print : [`print.css`](../packages/pedagokit/src/print.css)
