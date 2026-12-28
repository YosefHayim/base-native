// The last page as a picture, and its parts while the next page is on its way.
const TONE =
  'light-dark(color-mix(in srgb,var(--tm-foreground) 9%,var(--tm-background)),color-mix(in srgb,var(--tm-foreground) 14%,var(--tm-background)))'

export const pageTurnRules = [
  '#page-turn{position:fixed;inset:0;overflow:hidden;pointer-events:none}',
  '.page-picture{position:absolute;overflow:hidden;background:var(--tm-background)}',
  // A copy would start every entrance of the old page again.
  '.page-picture :not(.page-part){animation:none!important;transition:none!important}',
  '.page-parts{position:absolute}',
  `.page-part{position:absolute;box-sizing:border-box;background:${TONE};will-change:transform}`,
  '.page-part[data-kind=frame]{border:1px solid var(--docs-hairline);background:var(--docs-surface);box-shadow:var(--docs-sheetShadow)}',
  // They are pressed one after the other.
  '[data-moment=waiting] .page-part[data-kind=block]{animation:pagePartPress 2.4s ease-in-out infinite}',
  '[data-moment=lost] .page-part{opacity:.6;transition:opacity .4s}',
  '@keyframes pagePartPress{0%,17%,100%{scale:1}7%{scale:.955;background:color-mix(in srgb,var(--docs-accent) 15%,var(--tm-background))}}',
  '@media (prefers-reduced-motion:reduce){[data-moment=waiting] .page-part[data-kind=block]{animation:none}}',
  '@media (forced-colors:active){.page-part{border:1px solid GrayText}}',
]
