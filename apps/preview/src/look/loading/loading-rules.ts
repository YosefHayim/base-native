import { docsColors } from '@/docs/docs-colors'

// The card that the examples of the kit stand on.
const card = `box-sizing:border-box;border:1px solid ${docsColors.hairline};background:${docsColors.surface};box-shadow:${docsColors.sheetShadow}`

// What React Native styles can't say: keyframes, clipping and drawn lines.
export const loadingRules = [
  '.load-screen{position:absolute;inset:0;overflow:hidden;background:var(--tm-background);--load-tone:light-dark(color-mix(in srgb,var(--tm-foreground) 9%,var(--tm-background)),color-mix(in srgb,var(--tm-foreground) 14%,var(--tm-background)));--load-light:light-dark(color-mix(in srgb,var(--tm-foreground) 3%,var(--tm-background)),color-mix(in srgb,var(--tm-foreground) 25%,var(--tm-background)))}',

  '.load-component{position:absolute;inset:0;overflow:auto;scrollbar-width:none;opacity:1}',
  '.load-component::-webkit-scrollbar{display:none}',
  '[data-moment=looking]>.load-component,[data-moment=lost]>.load-component{opacity:0;transition:opacity .16s}',
  '.load-middle{box-sizing:border-box;min-height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:20px}',
  '.load-middle[data-is-screen=true]{height:100%;padding:0}',
  '.load-piece{width:100%;display:flex;flex-direction:column;align-items:center}',
  '[data-is-screen=true]>.load-piece{flex:1;align-items:stretch}',

  // The phones stay in their place, however long the words above them are.
  '#stage-description{min-height:3lh}',

  '.load-look{position:absolute;inset:0;pointer-events:none}',

  // A: the pen, and the light that follows it.
  '.load-sign{position:absolute;inset:0;margin:auto;overflow:visible;fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:1}',
  '.load-ghost{color:var(--tm-foreground);opacity:.13;stroke:currentColor;transition:opacity .12s}',
  '[data-moment=arriving] .load-ghost{opacity:0}',
  '.load-pen{color:var(--tm-foreground);stroke:currentColor}',
  '.load-light{color:var(--docs-accent);stroke:currentColor}',
  '.load-light>*{opacity:0}',
  '[data-moment=lost] .load-pen{opacity:.35;transition:opacity .4s}',
  '[data-moment=lost] .load-light{display:none}',

  // B: one plan, and one light over all of it.
  '.load-plan{animation:loadAppear .18s ease-out}',
  '.load-place{position:absolute;left:0;right:0}',
  // The shapes are measured from left to right.
  '.load-place:dir(rtl),.load-parts:dir(rtl){scale:-1 1}',
  `.load-frame{position:absolute;${card}}`,
  '.load-shapes{position:absolute;inset:0;background:var(--load-tone)}',
  '.load-passing-light{position:absolute;inset:-20% -60%;background:linear-gradient(100deg,transparent 30%,var(--load-light) 50%,transparent 70%);animation:loadPass 2.200s cubic-bezier(.4,0,.4,1) infinite}',
  '[data-moment=arriving]>.load-plan{opacity:0;transition:opacity .26s ease-out;animation:none}',
  '[data-moment=lost] .load-passing-light{opacity:0;transition:opacity .4s}',

  // C: the parts, which are pressed one after the other while they wait.
  '.load-part{position:absolute;background:var(--load-tone);animation:loadPress 2.400s ease-in-out infinite;will-change:transform}',
  `.load-part[data-kind=frame]{${card};animation:none}`,
  '[data-moment=arriving] .load-part{opacity:0;transition:opacity .22s ease-out;transition-delay:var(--load-turn)}',
  '[data-moment=lost] .load-part{animation-play-state:paused}',

  '@keyframes loadAppear{from{opacity:0}}',
  '@keyframes loadPass{from{transform:translateX(-62%)}to{transform:translateX(62%)}}',
  '@keyframes loadPress{0%,17%,100%{scale:1}7%{scale:.955;background:color-mix(in srgb,var(--docs-accent) 15%,var(--tm-background))}}',

  '@media (prefers-reduced-motion:reduce){.load-passing-light,.load-part{animation:none}.load-passing-light{opacity:0}}',
  '@media (forced-colors:active){.load-shapes{background:GrayText}.load-part,.load-frame{border:1px solid GrayText}}',
].join('')
