const FONT = 'var(--site-font)'

const rules = [
  '#next-wall-tabs{margin-top:28px;overflow-x:auto;padding:2px 0 6px;scrollbar-width:none;--fade-before:0px;--fade-after:0px;mask-image:linear-gradient(to right,transparent,#000 var(--fade-before),#000 calc(100% - var(--fade-after)),transparent)}',
  '#next-wall-tabs[data-before=true]{--fade-before:48px}',
  '#next-wall-tabs[data-after=true]{--fade-after:48px}',
  '.next-tab-row,.next-tab-marker{display:flex;gap:2px}',
  '.next-tab-row{position:relative;width:max-content}',
  `.next-tab{flex:none;display:flex;gap:7px;align-items:center;height:44px;padding:0 13px;border:0;border-radius:99px;background:transparent;color:var(--tm-foreground);font:500 14px ${FONT};cursor:pointer}`,
  '.next-tab b{font-weight:400;color:var(--tm-mutedForeground)}',
  'button.next-tab:hover{background:var(--tm-accent)}',
  'button.next-tab:focus-visible{outline:2px solid var(--tm-foreground);outline-offset:-2px}',
  '.next-tab-marker{position:absolute;inset:0;pointer-events:none;background:var(--tm-foreground)}',
  '.next-tab-marker .next-tab,.next-tab-marker .next-tab b{color:var(--tm-background)}',
  // The drawing swaps its dark and light lines and keeps its green.
  '.next-tab-marker svg{filter:invert(1) hue-rotate(180deg)}',

  '#next-wall-frame{position:relative}',
  '@media (prefers-reduced-motion:no-preference){',
  '.next-wall-arrival{animation:wallArrives .34s cubic-bezier(.22,.8,.24,1) backwards}',
  '.next-wall-arrival[data-from=start]{--from:-48px}',
  '.next-wall-arrival:dir(rtl){--from:-48px}',
  '.next-wall-arrival[data-from=start]:dir(rtl){--from:48px}',
  '@keyframes wallArrives{from{opacity:0;translate:var(--from,48px) 0}}}',

  // It scrolls sideways by itself, so a drag inside a part stays with the part.
  '#next-wall{display:flex;gap:14px;margin-top:14px;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;padding-bottom:14px;scrollbar-width:thin}',
  '.next-wall-copy{flex:none;display:grid;grid-auto-flow:column dense;grid-template-rows:repeat(27,24px);grid-auto-columns:min(360px,82vw);column-gap:14px}',
  // A part that covers its page covers only its own tile.
  '.next-tile{contain:layout paint;display:flex;flex-direction:column;box-sizing:border-box;margin-bottom:14px;padding:14px 14px 4px;min-width:0;border-radius:22px;background:var(--tm-secondary);overflow:hidden}',
  '.next-tile-room{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr);align-content:safe center;overflow:auto;scrollbar-width:none}',
  '.next-tile-room>div{display:flex;flex-direction:column;align-items:stretch}',
  // A finger that drags inside such a part moves the part, not the wall. The
  // page still scrolls up and down, and the wall by its arrows and other tiles.
  '.next-tile[data-dragged=true] .next-tile-room,.next-tile-room:has([role=slider]){touch-action:pan-y}',
  '.next-tile[data-dragged=true] .next-tile-room *,.next-tile-room:has([role=slider]) *{touch-action:pan-y}',
  // The whole phone, not only its head.
  '.next-tile[data-screen-picture=true] .next-tile-room>div>div{height:506px!important}',
  `.next-tile-name{display:block;line-height:40px;font:500 13px/40px ${FONT};color:var(--tm-mutedForeground)}`,
  '.next-tile a{text-decoration:none}',
  '.next-tile a:hover .next-tile-name{color:var(--tm-foreground);text-decoration:underline}',

  // One at each side, half way down the wall. The look of the kit's carousel.
  '#next-wall-moves button{position:absolute;top:calc(50% - 22px);display:flex;align-items:center;justify-content:center;width:44px;height:44px;border:1px solid var(--tm-border);border-radius:12px;background:var(--tm-background);color:var(--tm-foreground);box-shadow:0 6px 20px rgba(0,0,0,.16);cursor:pointer}',
  '#next-wall-moves button:first-child{inset-inline-start:8px}',
  '#next-wall-moves button:last-child{inset-inline-end:8px}',
  '#next-wall-moves button:hover{background:var(--tm-secondary)}',
  '#next-wall-moves button:focus-visible{outline:2px solid var(--tm-foreground);outline-offset:2px}',
  '#next-wall-moves button:first-child svg{scale:-1 1}',
  '#next-wall-moves:dir(rtl) button svg{scale:-1 1}',
  '#next-wall-moves:dir(rtl) button:first-child svg{scale:1}',
  // A finger swipes the wall, so there the arrows wait below it.
  '@media (width < 700px){#next-wall-moves{display:flex;justify-content:flex-end;gap:8px}#next-wall-moves button{position:static;box-shadow:none}}',
].join('')

export function WallRules() {
  return <style>{rules}</style>
}
