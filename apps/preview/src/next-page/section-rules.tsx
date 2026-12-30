const FONT = 'var(--site-font)'

const rules = [
  `#rows-below button{font-family:${FONT}}`,
  '#rows-below .next-line{margin-top:12px;font-size:18px;line-height:28px;color:var(--tm-mutedForeground);max-width:560px}',

  '#next-group-board{display:grid;grid-template-columns:260px minmax(0,1fr);gap:20px;margin-top:36px}',
  '#next-group-list{display:grid;gap:2px;align-content:start}',
  '#next-group-list button{display:flex;justify-content:space-between;align-items:center;height:44px;padding:0 14px;border:0;border-radius:10px;background:transparent;color:var(--tm-foreground);font-size:16px;cursor:pointer}',
  '#next-group-list button b{font-weight:400;font-variant-numeric:tabular-nums;color:var(--tm-mutedForeground)}',
  '#next-group-list button:hover{background:var(--tm-accent)}',
  '#next-group-list button[aria-pressed=true]{background:var(--tm-foreground);color:var(--tm-background)}',
  '#next-group-list button[aria-pressed=true] b{color:var(--tm-background)}',
  '#next-group-part{min-width:0;display:grid;align-content:center;justify-items:center;padding:20px;border-radius:24px;background:var(--tm-secondary)}',
  '#next-group-part>div{width:100%;max-width:440px;justify-self:center;justify-content:center}',
  `#next-group-names a{color:inherit;text-decoration:none;font-family:${FONT}}`,
  '#next-group-names a:hover{color:var(--tm-foreground)}',
  // The template's screens paint their own parts with the color of the client.
  '#next-booking-phones{--yours:var(--tm-primary)}',
  '#next-group-names{display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:20px;max-height:92px;overflow:auto;font-size:14px;line-height:24px;color:var(--tm-mutedForeground)}',

  '.next-chips{display:flex;flex-wrap:wrap;gap:6px}',
  '.next-chips button{min-height:44px;padding:0 14px;border:1px solid var(--tm-border);border-radius:999px;background:transparent;color:var(--tm-foreground);font-size:14px;cursor:pointer}',
  '.next-chips button[aria-pressed=true]{background:var(--tm-foreground);border-color:var(--tm-foreground);color:var(--tm-background)}',

  '#next-coin-controls,#next-apps-phones{font-family:var(--site-font)}',

  // The coin and the file it comes from.
  // Each of the three fits in one window of a laptop, under the title.
  '#next-coin,#next-ask{padding-top:40px}',
  '#rows-below #next-coin h2,#rows-below #next-ask h2{max-width:none;font-size:40px;line-height:46px}',
  '#next-coin-board{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr) 320px;gap:16px;margin-top:24px}',
  '#next-coin-tilt{transform:perspective(700px) rotateY(var(--turn,0deg)) rotateX(var(--lean,0deg));transition:transform .15s ease-out}',
  '#next-coin-stage{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-rows:1fr auto;align-items:center;justify-items:center;min-height:440px;padding:24px;border-radius:28px;background:#0c0d10}',
  '#next-coin-light{position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at var(--light-x,32%) var(--light-y,22%),#ffffff30,transparent 34%),radial-gradient(circle at 50% 46%,color-mix(in srgb,currentColor 42%,transparent),transparent 58%),repeating-radial-gradient(circle at 50% 46%,transparent 0 33px,#ffffff0b 34px 35px);transition:color .4s}',
  '#next-coin-stage p{font-size:13px;color:#a7abb4!important}',
  '#next-coin-code{display:grid;grid-template-rows:auto 1fr auto;gap:12px;min-width:0;padding:20px;border:1px solid var(--tm-border);border-radius:28px;background:#0c0d10}',
  '#rows-below #next-coin-code figcaption{font:13px/20px ui-monospace,SFMono-Regular,Menlo,monospace;text-align:left;color:#a7abb4}',
  '#next-coin-code [data-tone=keyword]{color:#8b8f9a}#next-coin-code [data-tone=string]{color:#6fcf9b}#next-coin-code [data-tone=component],#next-coin-code [data-tone=name]{color:#8fa8ff}',
  // A larger look at the coin on a wide page. Its own size stays what the file says.
  '@media (width >= 960px){#next-coin-stage>div:not(#next-coin-light){zoom:1.35}}',
  '#next-coin-code pre{margin:0;direction:ltr;overflow-x:auto;color:var(--tm-foreground);font:14px/26px ui-monospace,SFMono-Regular,Menlo,monospace}',
  '#next-coin-code pre div{display:flex;min-width:max-content;height:26px;border-radius:6px;padding-inline-end:10px}',
  '#next-coin-code pre i{width:40px;flex:none;font-style:normal;color:var(--docs-faint)}',
  '#next-coin-code pre code{font:inherit;white-space:pre}',
  // A changed line is gold from end to end, with a bar at its start.
  '#next-coin-code pre div[data-changed=true]{background:#ffd25e;box-shadow:inset 5px 0 0 #fff;animation:next-line-written .8s ease-out}',
  '#next-coin-code pre div[data-changed=true] *{color:#14100a;font-weight:700}',
  '@keyframes next-line-written{from{background:#ffffff}to{background:#ffd25e}}',
  '#next-coin-controls{display:grid;gap:14px;align-content:start;padding:20px;border-radius:28px;background:var(--tm-secondary)}',
  '#next-coin-controls .next-chips{flex-wrap:nowrap;gap:4px}#next-coin-controls .next-chips button{padding:0 12px;min-height:40px}',
  '#next-coin-controls fieldset{display:grid;gap:6px;min-width:0;margin:0;padding:0;border:0}',
  '#next-coin-controls legend{padding:0 0 6px;float:left;width:100%;font-size:14px;font-weight:600;color:var(--tm-foreground)}',
  '#next-coin-controls legend b{margin-inline-start:8px;font-weight:400;font-variant-numeric:tabular-nums;color:var(--tm-mutedForeground)}',
  '.next-swatches{display:flex;flex-wrap:wrap;gap:8px}',
  '.next-swatches button{width:44px;height:44px;border:2px solid transparent;border-radius:999px;padding:0;background:linear-gradient(135deg,#ffffff99,transparent 45%,#00000055),currentColor;background-clip:content-box;cursor:pointer}',
  '.next-swatches button[aria-pressed=true]{border-color:var(--tm-foreground);padding:3px}',
  '.next-switch-row{display:flex;justify-content:space-between;align-items:center;min-height:36px;color:var(--tm-foreground);font-size:15px}',
  '#next-coin-reset{justify-self:start;min-height:44px;padding:0;border:0;background:transparent;color:var(--tm-mutedForeground);font-size:14px;text-decoration:underline;cursor:pointer}',

  // The phones.
  '#next-apps-phones{display:flex;justify-content:safe center;gap:40px;margin-top:36px;padding:4px 4px 12px;overflow-x:auto;scroll-snap-type:x proximity}',
  '#next-apps-phones figure{flex:none;width:280px;display:grid;justify-items:center;align-content:start;gap:12px;scroll-snap-align:center}',
  '#next-apps-phones figcaption{color:var(--tm-foreground);font-size:17px;font-weight:600}',
  '#next-apps-phones .next-chips{justify-content:center;flex-wrap:nowrap;gap:4px}',
  '#next-apps-phones .next-chips button{padding:0 11px;font-size:13px}',
  '.next-phone-room{width:280px;height:592px}',
  '#next-apps-all{display:flex;justify-content:center;margin-top:24px}',

  // The requests and the player.
  '#next-ask-rows{display:grid;gap:8px;margin-top:16px}',
  '.next-request{display:flex;align-items:center;gap:10px;flex:none;min-height:48px;padding:0 18px;border:1px solid var(--tm-border);border-radius:999px;background:var(--tm-background);color:var(--tm-foreground);font-size:15px;white-space:nowrap;cursor:pointer}',
  '.next-request:hover{background:var(--tm-accent)}',
  '.next-request[aria-pressed=true]{border-color:var(--tm-foreground);box-shadow:inset 0 0 0 1px var(--tm-foreground)}',
  '#next-ask-player{font-family:var(--site-font);position:relative;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);grid-template-rows:48px 430px;margin-top:12px;border:1px solid var(--tm-border);border-radius:28px;overflow:hidden}',
  '#next-ask-bar{grid-column:1/-1;display:flex;align-items:center;gap:12px;padding:0 16px;border-bottom:1px solid var(--tm-border);color:var(--tm-foreground)}',
  '#next-ask-bar span{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600}',
  '#next-ask-bar small{margin-inline-start:auto;font-size:13px;color:var(--tm-mutedForeground)}',
  '#next-ask-bar button{min-height:40px;padding:0 14px;border:1px solid var(--tm-border);border-radius:999px;background:transparent;color:var(--tm-foreground);cursor:pointer}',
  '#next-ask-talk{display:grid;grid-template-rows:minmax(0,1fr) auto;gap:12px;min-width:0;min-height:0;padding:16px;border-inline-end:1px solid var(--tm-border)}',
  '#next-ask-messages{display:flex;flex-direction:column;gap:8px;min-height:0;overflow:auto}',
  // New messages are added below, so nothing already read moves.
  '#next-ask-messages>*{flex:none}',
  '.next-ask-own{display:grid;gap:10px}',
  '#next-ask-messages code{flex:none;direction:ltr;padding:10px 14px;border-radius:10px;background:var(--tm-secondary);color:var(--tm-foreground);font-size:14px;overflow-x:auto}',
  '#next-ask-stage{min-width:0;min-height:0;overflow:auto;display:grid;align-content:safe center;justify-items:center;padding:10px;background:var(--tm-secondary)}',
  '#next-ask-stage>div{width:100%;max-width:440px;justify-content:center}',
  // The tallest parts are drawn a little smaller, so they are seen whole.
  '@media (width >= 960px){#next-ask-stage[data-part=search-bar]>div,#next-ask-stage[data-part=chat-input]>div{zoom:.95}#next-ask-stage[data-part=number-keypad]>div{zoom:.84}#next-ask-stage[data-part=kanban-board]>div{zoom:.9}}',
  // The part stands there from the start, pale until the talk adds it.
  '#next-ask-stage{transition:opacity .4s}#next-ask-stage[data-added=false]{opacity:.45}',
  '#next-ask-sides{display:none}',
  '#next-ask-cursor{position:absolute;left:0;top:0;width:26px;height:26px;pointer-events:none;fill:var(--tm-foreground);stroke:var(--tm-background);stroke-width:1.5;transition:transform .65s cubic-bezier(.5,0,.2,1)}',
  '#next-ask-cursor[data-pressing=true] path{scale:.8}',

  '#next-booking{display:grid;gap:36px}',
  '#next-booking-words{display:grid;justify-items:start;gap:4px}',
  '#next-price{margin:14px 0!important;color:var(--tm-mutedForeground)}',
  '#next-price strong{font-size:36px;color:var(--tm-foreground);margin-inline-end:8px}',
  '#next-booking-phones{display:flex;justify-content:safe center;gap:28px;overflow-x:auto;padding-bottom:8px}',
  '#next-booking-phones>*{flex:none}',

  '@media (width < 860px){#next-group-board{grid-template-columns:minmax(0,1fr)}#next-group-list{display:flex;overflow-x:auto}#next-group-list button{flex:none;gap:10px}#next-group-part{padding:10px}}',
  '@media (width < 960px){#next-coin-board{grid-template-columns:minmax(0,1fr)}#next-coin-stage{min-height:340px}#next-coin-code{order:1}#next-coin-controls .next-chips{flex-wrap:wrap}#next-ask-player{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto 500px}#next-ask-sides{display:flex;gap:6px;justify-content:center;padding:8px;border-bottom:1px solid var(--tm-border)}#next-ask-talk,#next-ask-stage{grid-area:3/1}#next-ask-player[data-side=part] #next-ask-talk,#next-ask-player[data-side=talk] #next-ask-stage{visibility:hidden}#next-ask-talk{border-inline-end:0}#next-ask-bar{flex-wrap:wrap;padding:8px 12px;row-gap:4px}#next-ask-stage{padding:10px}#next-coin-code pre{font-size:13px}#next-apps-phones{justify-content:flex-start;gap:20px}}',
]

export function NextSectionRules() {
  return <style>{rules.join('')}</style>
}
