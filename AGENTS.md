# vellen-ui Component Conventions

Read this file before adding or modifying any component in `vellen-ui`.

## Architecture Principles

1. **Zero third-party runtime dependencies.** `dependencies` must stay empty; only `react >= 18` and `react-dom >= 18` are `peerDependencies`. Use inline SVGs in `src/core/icons.tsx` for built-in control glyphs (close, check, chevron, eye, spinner, status icons).
2. **Pure CSS + Semantic Tokens (`--vl-*`) inside `@layer components`.**
   - Component code must **never** use Tailwind utility classes and must **never** `import '*.css'`.
   - Consumers explicitly import `vellen-ui/styles.css` (or `vellen-ui/styles/base.css` + per-component entries).
   - Wrapping every component rule inside `@layer components { ... }` ensures consumers using Tailwind CSS v4 (`@layer utilities`) can override spacing, width, radius, or colors directly via `className` with zero `!important`.
3. **Never pollute global host layout by default.** `styles.css` only styles `.vl-*` elements. Optional `html`/`body`/scrollbar styling lives strictly in `src/styles/page.css` (`vellen-ui/page.css`).
4. **Keep components decoupled from product business logic.** No project-specific flags (`isProjectA`, domain copy, etc.). Project differences are expressed via CSS token overrides (`data-theme`, `data-density`, or custom `--vl-*` tokens) and JSX composition.
5. **Single-file size discipline.** Keep individual files concise and readable (≤ 600 lines); split pure helpers (`*Utils.ts`) cleanly when logic grows, never mechanically.

## Naming & Token Rules

- **CSS tokens**: `--vl-*`
  - Core 6 palette inputs (themes only need to define these; everything else derives via `color-mix()`):
    `--vl-accent`, `--vl-accent-fg`, `--vl-bg`, `--vl-text`, `--vl-surface`, `--vl-code-bg` (plus optional `--vl-sidebar`, `--vl-verified`, `--vl-warning`, `--vl-danger`).
  - Derived semantic tokens: `--vl-text-muted`, `--vl-text-subtle`, `--vl-border`, `--vl-border-strong`, `--vl-hairline`, `--vl-accent-soft`, `--vl-accent-border`, `--vl-accent-hover`, `--vl-surface-hover`, `--vl-card`, `--vl-card-elevated`, `--vl-skeleton-base`, `--vl-skeleton-shine`.
  - Density & geometry tokens: `--vl-h-xs`, `--vl-h-sm`, `--vl-h-md`, `--vl-h-lg`, `--vl-radius-xs`, `--vl-radius-sm`, `--vl-radius-control`, `--vl-radius-box`, `--vl-radius-card`, `--vl-radius-panel`, plus `--vl-radius-field` (single-line controls and buttons; capsule by default, override with a fixed length for rounded rectangles) and `--vl-corner-field` (`round` by default; set `superellipse(1.75)` together with a fixed field radius for squircle controls).
  - Motion tokens: `--vl-ms` (1 by default, 0 under `prefers-reduced-motion: reduce` or `data-motion="reduced"`), `--vl-dur-1..4`, `--vl-ease-out`, `--vl-ease-in`, `--vl-spring-soft`, `--vl-spring`, `--vl-spring-snappy` (with `linear()` spring physics under `@supports`).
- **CSS classes**: `.vl-<component>`, modifiers `.vl-<component>--<variant|size>`, sub-parts `.vl-<component>__<part>`, states via `aria-*`, `data-*`, or `.is-*`.

## Interaction & Accessibility Discipline

- Guard hover-only visual states under `@media (hover: hover)` when appropriate so touch devices do not stick in hover state.
- Every duration in CSS must be multiplied by `var(--vl-ms)` (e.g., `calc(150ms * var(--vl-ms))` or using `--vl-dur-*`).
- All modals/overlays/popups must register with `src/core/overlayStack.ts` (`useOverlayEscape`, `useBodyScrollLock`, `useFocusTrap`) so nested Escape keys and focus restoration never leak.
- All interactive components must forward `ref`, pass through `className` and native HTML attributes, and work with keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`, arrows where applicable).
- Update `scripts/build-styles.mjs` and `src/index.ts` whenever adding a new component.

## Verification Before Handoff

Run all checks from repository root:
```bash
npm run typecheck
npm test
npm run build
```
Every component must include a Vitest + Testing Library test file covering rendering, controlled/uncontrolled behavior, keyboard interactions, and disabled/loading states.
