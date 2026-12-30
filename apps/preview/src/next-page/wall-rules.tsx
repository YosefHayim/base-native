const FONT = 'var(--site-font)'

const rules = [
  '#next-wall-tabs{display:flex;gap:4px;margin-top:28px;overflow-x:auto;padding-bottom:6px}',
  `#next-wall-tabs button{flex:none;display:flex;gap:8px;align-items:center;height:44px;padding:0 16px;border:0;border-radius:99px;background:transparent;color:var(--tm-foreground);font:500 14px ${FONT};cursor:pointer}`,
  '#next-wall-tabs button b{font-weight:400;color:var(--tm-mutedForeground)}',
  '#next-wall-tabs button:hover{background:var(--tm-accent)}',
  '#next-wall-tabs button[aria-pressed=true]{background:var(--tm-foreground);color:var(--tm-background)}',
  '#next-wall-tabs button[aria-pressed=true] b{color:var(--tm-background)}',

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
  '.next-tile[data-screen-picture=true] .next-tile-room>div>div{height:488px!important}',
  `.next-tile-name{display:block;line-height:40px;font:500 13px/40px ${FONT};color:var(--tm-mutedForeground)}`,
  '.next-tile a{text-decoration:none}',
  '.next-tile a:hover .next-tile-name{color:var(--tm-foreground);text-decoration:underline}',

  '#next-wall-moves{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}',
  '#next-wall-moves button{width:44px;height:44px;border:1px solid var(--tm-border);border-radius:50%;background:transparent;color:var(--tm-foreground);font-size:18px;cursor:pointer}',
  '#next-wall-moves button:hover{background:var(--tm-accent)}',
  "#next-wall-moves button::before{content:'\\2190'}",
  "#next-wall-moves button+button::before{content:'\\2192'}",
  '#next-wall-moves:dir(rtl) button::before{display:inline-block;scale:-1 1}',
].join('')

export function WallRules() {
  return <style>{rules}</style>
}
