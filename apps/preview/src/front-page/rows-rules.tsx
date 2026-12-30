import { topBarHeight } from '@/docs/shell/docs-top-bar'

import { COLUMN_GAP } from './row-places'
import { SHOWCASE_ID_START } from './row-slot'

// The row is 500 pixels high at a zoom of 1.
const rowZooms = [
  '#rows-scene{--zoom:.88}',
  '@media (height > 980px){#rows-scene{--zoom:1.12}}',
  '@media (height < 860px){#rows-scene{--zoom:.86}}',
  '@media (height < 760px){#rows-scene{--zoom:.74}}',
  '@media (width < 760px){#rows-scene{--zoom:.64}}',
  '@media (width < 760px) and (height < 760px){#rows-scene{--zoom:.6}}',
]

// Two grounds meet in one edge. Things stand on the light side of it and hang
// from the dark side, like a skyline over water.
const grounds = [
  '[data-ground][data-theme-scope=light]{--far:#fafafa;--near:#e4e5eb;--lip:#ffffff}',
  '[data-ground][data-theme-scope=dark]{--far:#09090b;--near:#1b1c22;--lip:#34353d}',
  `#rows-scene{position:relative;padding-top:${topBarHeight}px;overflow:clip}`,
  '[data-ground]{position:relative}',
  '[data-ground=day]{background:linear-gradient(var(--far) 30%,var(--near))}',
  '[data-ground=night]{background:linear-gradient(var(--near),var(--far) 62%)}',
  '[data-ground=night]::before{content:"";position:absolute;inset:0 0 auto;height:1px;background:var(--lip)}',
]

const rows = [
  '[data-room]{position:relative;overflow:clip;overflow-clip-margin:0px;height:calc(var(--zoom)*500px + var(--room-over,0px));cursor:grab;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none;direction:ltr}',
  '[data-room]:active{cursor:grabbing}',
  '[data-room=day]{--room-over:26px}',
  '[data-room=night]{--room-over:40px}',
  `[data-track]{position:relative;display:flex;width:max-content;height:100%;gap:calc(var(--zoom)*${COLUMN_GAP}px);padding-right:calc(var(--zoom)*${COLUMN_GAP}px);will-change:transform}`,
  // As high as the row, so a column stays when its second part arrives later.
  '[data-room=day] [data-track]{align-items:stretch}',
  '[data-room=night] [data-track]{align-items:flex-start}',

  '[data-column]{display:flex;flex:none;gap:calc(var(--zoom)*26px)}',
  '[data-room=day] [data-column]{flex-direction:column-reverse}',
  '[data-room=night] [data-column]{flex-direction:column}',

  // A script that comes at once shows no wait.
  '[data-wait]{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;animation:show-wait .2s .15s backwards}',
  '[data-wait]>*{border-radius:999px;background:var(--tm-background);box-shadow:0 0 0 12px var(--tm-background)}',
  '@keyframes show-wait{from{opacity:0}}',

  '[data-slot],[data-carrier]{width:calc(var(--part-width)*var(--part-scale)*var(--zoom)*1px)}',
  '[data-slot]{height:calc(var(--part-height)*var(--part-scale)*var(--zoom)*1px)}',
  '[data-carrier]{min-height:calc(var(--part-height)*var(--part-scale)*var(--zoom)*1px)}',
  '[data-slot]{position:relative;flex:none;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent}',
  // One browser draws a part a few pixels higher. It still stands on the edge.
  '[data-side=day]{display:flex;align-items:flex-end}',
  '[data-carrier]{transform-origin:0 0}',
  '[data-slot]>[data-carrier]{transition:translate .45s cubic-bezier(.2,.8,.2,1);pointer-events:none}',
  '@media (hover:hover){[data-side=day]:hover>[data-carrier]{translate:0 -7px}[data-side=night]:hover>[data-carrier]{translate:0 7px}}',
  // With the letters of another system a part can be a line shorter. It still
  // fills its place.
  '[data-body]{zoom:calc(var(--zoom)*var(--part-scale));width:calc(var(--part-width)*1px);min-height:calc(var(--part-height)*1px)}',
  '[dir=rtl] [data-body]{direction:rtl}',
  '[data-slot]:focus-visible{outline:2px solid var(--tm-focusRing);outline-offset:8px;border-radius:24px}',
]

const sceneWords = [
  '#rows-words{display:grid;grid-template-columns:auto minmax(0,472px);align-items:end;justify-content:space-between;gap:40px;padding:26px 48px 30px}',
  '#rows-title{font-size:72px;line-height:72px;letter-spacing:-3.4px}',
  '#rows-title>span{display:block}',
  '#rows-introduction{display:grid;gap:18px}',
  '#rows-actions{display:flex;flex-wrap:wrap;gap:10px}',
  '@media (width < 1100px){#rows-words{gap:28px;grid-template-columns:auto minmax(0,460px)}#rows-title{font-size:52px;line-height:54px;letter-spacing:-2.2px}}',
  '@media (width < 860px){#rows-words{grid-template-columns:minmax(0,1fr);padding:14px 20px 10px;gap:10px}#rows-title{font-size:41px;line-height:43px;letter-spacing:-1.6px}#rows-introduction{gap:14px}}',
]

const EDGE = 'transparent,#000 48px,#000 calc(100% - 48px),transparent'

const agents = [
  '#rows-agents{display:flex;align-items:center;gap:20px;padding:0 0 22px 48px}',
  '#rows-agents-words{flex:none;margin:0;color:var(--tm-mutedForeground);font:15px/24px var(--site-font)}',
  `#rows-agents-room{flex:1;min-width:0;overflow:clip;-webkit-mask:linear-gradient(90deg,${EDGE});mask:linear-gradient(90deg,${EDGE})}`,
  '#rows-agents .rows-line{min-width:200%;animation-duration:70s}',
  '#rows-agents:hover .rows-line,#rows-agents:active .rows-line{animation-play-state:paused}',
  '.rows-agents{display:flex;flex:1 0 auto;justify-content:space-around;gap:36px;margin:0;padding:0 36px 0 0;list-style:none}',
  '.rows-agents li{color:var(--tm-foreground);font:500 18px/32px var(--site-font);letter-spacing:-.3px;white-space:nowrap}',
  '@media (width < 860px){#rows-agents{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;padding:10px 0 14px}#rows-agents-words{padding-inline:20px}.rows-agents{gap:26px;padding-right:26px}.rows-agents li{font-size:16px;line-height:28px}}',
  '@media (prefers-reduced-motion:reduce){#rows-agents .rows-line{min-width:0}#rows-agents-room{-webkit-mask:none;mask:none}.rows-agents+.rows-agents{display:none}}',
]

const control = [
  '#rows-control{position:relative;z-index:5;display:flex;align-items:center;justify-content:center;gap:6px;height:84px}',
  '#rows-hint{position:absolute;inset-inline-start:48px;margin:0;color:var(--tm-mutedForeground);font:15px/22px var(--site-font)}',
  '@media (width < 1200px){#rows-hint{display:none}}',
  '.rows-choices{display:flex;align-items:center;padding-inline-end:6px;border-inline-end:1px solid var(--docs-hairline)}',
  '#rows-control button,.rows-own-color{position:relative;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;color:var(--tm-foreground);cursor:pointer}',
  '.rows-color i{width:24px;height:24px;border-radius:50%;background:currentColor;box-shadow:0 0 0 1px var(--docs-dotRim);transition:scale .25s,box-shadow .25s}',
  '.rows-color:hover i{scale:1.14}',
  '.rows-color[aria-pressed=true] i,.rows-own-color[data-chosen=true] i{box-shadow:0 0 0 3px var(--near),0 0 0 5px var(--tm-foreground)}',
  '.rows-own-color i{background:conic-gradient(#e5484d,#f5a524,#30a46c,#0091ff,#8e4ec6,#e5484d)}',
  '.rows-own-color input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}',
  '.rows-corners i{width:18px;height:18px;border:2px solid var(--docs-faint);border-inline-end:0;border-bottom:0;transition:border-color .2s}',
  '.rows-corners[data-corners=soft] i{border-start-start-radius:7px}',
  '.rows-corners[data-corners=round] i{border-start-start-radius:18px}',
  '.rows-corners[aria-pressed=true] i,.rows-corners:hover i{border-color:var(--tm-foreground)}',
  '#rows-control .rows-light:hover{background:var(--docs-fill)}',
  '@media (width < 520px){#rows-control{gap:2px;height:72px}#rows-control button,.rows-own-color{width:32px;height:44px}.rows-color i{width:20px;height:20px}.rows-choices{padding-inline-end:2px}}',
  '@media (width < 380px){#rows-control button,.rows-own-color{width:31px}}',
]

const names = [
  '#rows-names{padding:64px 0 84px;overflow:clip}',
  '#rows-names-words{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 32px;padding:0 48px 18px}',
  '.rows-line{display:flex;width:max-content;direction:ltr;animation:rows-names 520s linear infinite}',
  '.rows-line[data-line="1"]{animation-direction:reverse}',
  '#rows-names:hover .rows-line{animation-play-state:paused}',
  '.rows-names{display:flex;flex:none;gap:34px;padding-right:34px}',
  '.rows-names a{color:var(--tm-mutedForeground);font:var(--site-title-weight) 34px/48px var(--site-font);letter-spacing:-1px;white-space:nowrap;text-decoration:none}',
  '.rows-names a:hover{color:var(--tm-foreground)}',
  '@keyframes rows-names{to{transform:translateX(-50%)}}',
  '@media (width < 860px){#rows-names{padding:44px 0 60px}#rows-names-words{padding-inline:20px}.rows-names a{font-size:26px;line-height:40px}}',
  '@media (prefers-reduced-motion:reduce){.rows-line{animation:none;width:auto;overflow-x:auto}.rows-names+.rows-names{display:none}}',
]

// The ready pieces of the website stand on a sheet of their own. Here each part
// says how it stands. A sheet has a rule for its own id, and :is(#any) is how
// these rules weigh more.
const READY_PIECE = `:is(#any,[id^=${SHOWCASE_ID_START}])`

const partLooks = [
  `${READY_PIECE}{max-width:none;box-sizing:border-box}`,
  `[data-look=free] ${READY_PIECE}{border-color:transparent;background:none;box-shadow:none;padding:0 0 34px}`,
  `[data-room=night] [data-look=free] ${READY_PIECE}{padding:34px 0 0}`,
  `[data-look=sheet] ${READY_PIECE}{border-radius:28px}`,

  // On a plate in the chosen color a part swaps its two colors.
  '[data-look=brand]{--plate:var(--tm-primary);--on-plate:var(--tm-primaryForeground)}',
  '[data-testid=rows-inverse]{--tm-primary:var(--on-plate);--tm-background:var(--plate);--tm-focusRing:var(--on-plate);--tm-chosenControl:var(--on-plate);--tm-emptyControl:color-mix(in srgb,var(--on-plate) 65%,var(--plate));--tm-secondary:color-mix(in srgb,var(--on-plate) 32%,transparent)}',
]

const forward = [
  '#forward{position:fixed;inset:0;z-index:60;visibility:hidden;transition:visibility 0s .46s}',
  '#forward[data-open=true]{visibility:visible;transition:none}',
  ':root[data-forward] #theme-scene{z-index:59!important}',
  // The question about counting visits stands in front, and the stage above it.
  ':root [data-holds-question]{z-index:auto}',
  '.consent{transition:z-index 0s .46s}',
  ':root[data-forward] .consent{z-index:61;transition:none}',
  // The sheet as a whole takes the focus first, and nobody can press it.
  'body>[data-rows-design] [tabindex="-1"]:not([role]):focus-visible{outline:none}',
  '#forward-veil{position:absolute;inset:0;background:var(--far);opacity:0;transition:opacity .4s}',
  '#forward[data-open=true] #forward-veil{opacity:.975}',
  '#forward-middle{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding-bottom:calc(96px + var(--question-room,0px));pointer-events:none}',
  '#forward-middle>*{pointer-events:auto}',
  '#forward-way-back{position:absolute;inset:0;pointer-events:none;overflow:clip}',
  '#forward-words{position:absolute;inset:auto 0 calc(26px + var(--question-room,0px));opacity:0;transition:opacity .25s;pointer-events:none}',
  '#forward[data-open=true] #forward-words{opacity:1;transition-delay:.12s;pointer-events:auto}',
  '.forward-button{position:absolute;top:calc(50% - 74px - var(--question-room,0px)/2);z-index:2;display:grid;place-items:center;width:52px;height:52px;padding:0;border:1px solid var(--docs-hairline);border-radius:50%;background:var(--docs-surface);color:var(--tm-foreground);cursor:pointer;opacity:0;transition:opacity .25s,scale .2s}',
  '#forward[data-open=true] .forward-button{opacity:1}',
  '.forward-button:hover{scale:1.06}',
  '.forward-button:active{scale:.95}',
  '#forward-previous{inset-inline-start:28px}',
  '#forward-next{inset-inline-end:28px}',
  '#forward-close{top:24px;inset-inline-end:28px}',
  '[dir=rtl] #forward-previous svg,[dir=rtl] #forward-next svg{scale:-1 1}',
  '@media (width < 760px){#forward-previous,#forward-next{top:auto;bottom:calc(30px + var(--question-room,0px))}#forward-previous{inset-inline-start:16px}#forward-next{inset-inline-end:16px}#forward-close{top:14px;inset-inline-end:14px}#forward-middle{padding:70px 0 calc(214px + var(--question-room,0px))}#forward-words{bottom:calc(96px + var(--question-room,0px))}#forward-words>div>:first-child{align-items:center}}',
]

// The new design runs over the page from the place that was pressed. Light and
// dark change from the edge between them.
const change = [
  '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}',
  '[data-change=color]::view-transition-new(root){animation:rows-color .85s cubic-bezier(.5,0,.15,1)}',
  '[data-change=light]::view-transition-new(root){animation:rows-light .9s cubic-bezier(.65,0,.15,1)}',
  '@keyframes rows-color{from{clip-path:circle(0 at var(--change-x) var(--change-y))}to{clip-path:circle(150vmax at var(--change-x) var(--change-y))}}',
  '@keyframes rows-light{from{clip-path:inset(var(--change-y) 0 calc(100% - var(--change-y)))}to{clip-path:inset(0)}}',
]

const calm =
  '@media (prefers-reduced-motion:reduce){[data-slot]>[data-carrier],#forward,#forward *{transition:none!important}::view-transition-new(root){animation:none!important}}'

const rules = [
  ...rowZooms,
  ...grounds,
  ...sceneWords,
  ...rows,
  ...control,
  ...names,
  // After the names, whose line they share.
  ...agents,
  ...partLooks,
  ...forward,
  ...change,
  calm,
].join('')

export function RowsRules() {
  return <style>{rules}</style>
}
