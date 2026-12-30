const FONT = 'var(--site-font)'

const shared = [
  '.front-section{max-width:1440px;margin:0 auto;padding:128px 48px 0;box-sizing:border-box}',
  `#front-below h2,#front-below h3,#front-below p,#front-below figcaption,#front-below dl,#front-below ul{margin:0;padding:0;font-family:${FONT}}`,
  '#front-below h2{max-width:900px;color:var(--tm-foreground);font-size:52px;font-weight:600;line-height:56px;letter-spacing:-2.1px;text-wrap:balance}',
  '#front-below p{color:var(--tm-mutedForeground);font-size:17px;line-height:26px;text-wrap:pretty}',
  '#front-below figure{margin:0}',
  '#front-below figcaption{color:var(--tm-mutedForeground);font-size:15px;line-height:22px}',
  '@media (width < 860px){.front-section{padding:84px 20px 0}#front-below h2{font-size:35px;line-height:39px;letter-spacing:-1.2px}}',
]

const questions = [
  '#front-questions{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:48px;align-items:start;padding-bottom:140px}',
  '@media (width < 860px){#front-questions{grid-template-columns:minmax(0,1fr);gap:20px;padding-bottom:88px}}',
]

const rules = [
  ...shared,
  ...questions,
  `#front-below button{font-family:${FONT}}`,
  '#front-below .front-line{margin-top:12px;font-size:18px;line-height:28px;color:var(--tm-mutedForeground);max-width:560px}',

  '.front-chips{display:flex;flex-wrap:wrap;gap:6px}',
  '.front-chips button{min-height:44px;padding:0 14px;border:1px solid var(--tm-border);border-radius:999px;background:transparent;color:var(--tm-foreground);font-size:14px;cursor:pointer}',
  '.front-chips button[aria-pressed=true]{background:var(--tm-foreground);border-color:var(--tm-foreground);color:var(--tm-background)}',

  '#front-coin-controls,#front-apps-phones{font-family:var(--site-font)}',

  // The coin and the file it comes from.
  // Each of the three fits in one window of a laptop, under the title.
  '#front-coin,#front-ask{padding-top:40px}',
  '#front-below #front-coin h2,#front-below #front-ask h2{max-width:none;font-size:40px;line-height:46px}',
  '#front-coin-board{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr) 320px;gap:16px;margin-top:24px}',
  '#front-coin-tilt{transform:perspective(700px) rotateY(var(--turn,0deg)) rotateX(var(--lean,0deg));transition:transform .15s ease-out}',
  '#front-coin-stage{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-rows:1fr auto;align-items:center;justify-items:center;min-height:440px;padding:24px;border-radius:28px;background:#0c0d10}',
  '#front-coin-light{position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at var(--light-x,32%) var(--light-y,22%),#ffffff30,transparent 34%),radial-gradient(circle at 50% 46%,color-mix(in srgb,currentColor 42%,transparent),transparent 58%),repeating-radial-gradient(circle at 50% 46%,transparent 0 33px,#ffffff0b 34px 35px);transition:color .4s}',
  '#front-coin-stage p{font-size:13px;color:#a7abb4!important}',
  '#front-coin-code{display:grid;grid-template-rows:auto 1fr auto;gap:12px;min-width:0;padding:20px;border:1px solid var(--tm-border);border-radius:28px;background:#0c0d10}',
  '#front-below #front-coin-code figcaption{font:13px/20px ui-monospace,SFMono-Regular,Menlo,monospace;text-align:left;color:#a7abb4}',
  '#front-coin-code [data-tone=keyword]{color:#8b8f9a}#front-coin-code [data-tone=string]{color:#6fcf9b}#front-coin-code [data-tone=component],#front-coin-code [data-tone=name]{color:#8fa8ff}',
  // A larger look at the coin on a wide page. Its own size stays what the file says.
  '@media (width >= 960px){#front-coin-stage>div:not(#front-coin-light){zoom:1.35}}',
  '#front-coin-code pre{margin:0;direction:ltr;overflow-x:auto;color:var(--tm-foreground);font:14px/26px ui-monospace,SFMono-Regular,Menlo,monospace}',
  '#front-coin-code pre div{display:flex;min-width:max-content;height:26px;border-radius:6px;padding-inline-end:10px}',
  '#front-coin-code pre i{width:40px;flex:none;font-style:normal;color:var(--docs-faint)}',
  '#front-coin-code pre code{font:inherit;white-space:pre}',
  // A changed line is gold from end to end, with a bar at its start.
  '#front-coin-code pre div[data-changed=true]{background:#ffd25e;box-shadow:inset 5px 0 0 #fff;animation:front-line-written .8s ease-out}',
  '#front-coin-code pre div[data-changed=true] *{color:#14100a;font-weight:700}',
  '@keyframes front-line-written{from{background:#ffffff}to{background:#ffd25e}}',
  '#front-coin-controls{display:grid;gap:14px;align-content:start;padding:20px;border-radius:28px;background:var(--tm-secondary)}',
  '#front-coin-controls .front-chips{flex-wrap:nowrap;gap:4px}#front-coin-controls .front-chips button{padding:0 12px;min-height:40px}',
  '#front-coin-controls fieldset{display:grid;gap:6px;min-width:0;margin:0;padding:0;border:0}',
  '#front-coin-controls legend{padding:0 0 6px;float:left;width:100%;font-size:14px;font-weight:600;color:var(--tm-foreground)}',
  '#front-coin-controls legend b{margin-inline-start:8px;font-weight:400;font-variant-numeric:tabular-nums;color:var(--tm-mutedForeground)}',
  '.front-swatches{display:flex;flex-wrap:wrap;gap:8px}',
  '.front-swatches button{width:44px;height:44px;border:2px solid transparent;border-radius:999px;padding:0;background:linear-gradient(135deg,#ffffff99,transparent 45%,#00000055),currentColor;background-clip:content-box;cursor:pointer}',
  '.front-swatches button[aria-pressed=true]{border-color:var(--tm-foreground);padding:3px}',
  '.front-switch-row{display:flex;justify-content:space-between;align-items:center;min-height:36px;color:var(--tm-foreground);font-size:15px}',
  '#front-coin-reset{justify-self:start;min-height:44px;padding:0;border:0;background:transparent;color:var(--tm-mutedForeground);font-size:14px;text-decoration:underline;cursor:pointer}',

  // The phones.
  '#front-apps-phones{display:flex;justify-content:safe center;gap:40px;margin-top:36px;padding:4px 4px 12px;overflow-x:auto;scroll-snap-type:x proximity}',
  '#front-apps-phones figure{flex:none;width:280px;display:grid;justify-items:center;align-content:start;gap:12px;scroll-snap-align:center}',
  '#front-apps-phones figcaption{color:var(--tm-foreground);font-size:17px;font-weight:600}',
  '#front-apps-phones .front-chips{justify-content:center;flex-wrap:nowrap;gap:4px}',
  '#front-apps-phones .front-chips button{padding:0 11px;font-size:13px}',
  '.front-phone-room{width:280px;height:592px}',
  '#front-apps-all{display:flex;justify-content:center;margin-top:24px}',

  // The requests and the player.
  '#front-ask-rows{display:grid;gap:8px;margin-top:16px}',
  '.front-request{display:flex;align-items:center;gap:10px;flex:none;min-height:48px;padding:0 18px;border:1px solid var(--tm-border);border-radius:999px;background:var(--tm-background);color:var(--tm-foreground);font-size:15px;white-space:nowrap;cursor:pointer}',
  '.front-request:hover{background:var(--tm-accent)}',
  '.front-request[aria-pressed=true]{border-color:var(--tm-foreground);box-shadow:inset 0 0 0 1px var(--tm-foreground)}',
  '#front-ask-player{font-family:var(--site-font);position:relative;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);grid-template-rows:48px 430px;margin-top:12px;border:1px solid var(--tm-border);border-radius:28px;overflow:hidden}',
  '#front-ask-bar{grid-column:1/-1;display:flex;align-items:center;gap:12px;padding:0 16px;border-bottom:1px solid var(--tm-border);color:var(--tm-foreground)}',
  '#front-ask-bar span{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600}',
  '#front-ask-bar small{margin-inline-start:auto;font-size:13px;color:var(--tm-mutedForeground)}',
  '#front-ask-bar button{min-height:40px;padding:0 14px;border:1px solid var(--tm-border);border-radius:999px;background:transparent;color:var(--tm-foreground);cursor:pointer}',
  '#front-ask-talk{display:grid;grid-template-rows:minmax(0,1fr) auto;gap:12px;min-width:0;min-height:0;padding:16px;border-inline-end:1px solid var(--tm-border)}',
  '#front-ask-messages{display:flex;flex-direction:column;gap:8px;min-height:0;overflow:auto}',
  // New messages are added below, so nothing already read moves.
  '#front-ask-messages>*{flex:none}',
  '.front-ask-own{display:grid;gap:10px}',
  '#front-ask-messages code{flex:none;direction:ltr;padding:10px 14px;border-radius:10px;background:var(--tm-secondary);color:var(--tm-foreground);font-size:14px;overflow-x:auto}',
  '#front-ask-stage{min-width:0;min-height:0;overflow:auto;display:grid;align-content:safe center;justify-items:center;padding:10px;background:var(--tm-secondary)}',
  '#front-ask-stage>div{width:100%;max-width:440px;justify-content:center}',
  // The tallest parts are drawn a little smaller, so they are seen whole.
  '@media (width >= 960px){#front-ask-stage[data-part=search-bar]>div,#front-ask-stage[data-part=chat-input]>div{zoom:.95}#front-ask-stage[data-part=number-keypad]>div{zoom:.84}#front-ask-stage[data-part=kanban-board]>div{zoom:.9}}',
  // The part stands there from the start, pale until the talk adds it.
  '#front-ask-stage{transition:opacity .4s}#front-ask-stage[data-added=false]{opacity:.45}',
  '#front-ask-sides{display:none}',
  '#front-ask-cursor{position:absolute;left:0;top:0;width:26px;height:26px;pointer-events:none;fill:var(--tm-foreground);stroke:var(--tm-background);stroke-width:1.5;transition:transform .65s cubic-bezier(.5,0,.2,1)}',
  '#front-ask-cursor[data-pressing=true] path{scale:.8}',

  '@media (width < 960px){#front-coin-board{grid-template-columns:minmax(0,1fr)}#front-coin-stage{min-height:340px}#front-coin-code{order:1}#front-coin-controls .front-chips{flex-wrap:wrap}#front-ask-player{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto 500px}#front-ask-sides{display:flex;gap:6px;justify-content:center;padding:8px;border-bottom:1px solid var(--tm-border)}#front-ask-talk,#front-ask-stage{grid-area:3/1}#front-ask-player[data-side=part] #front-ask-talk,#front-ask-player[data-side=talk] #front-ask-stage{visibility:hidden}#front-ask-talk{border-inline-end:0}#front-ask-bar{flex-wrap:wrap;padding:8px 12px;row-gap:4px}#front-ask-stage{padding:10px}#front-coin-code pre{font-size:13px}#front-apps-phones{justify-content:flex-start;gap:20px}}',
]

export function SectionRules() {
  return <style>{rules.join('')}</style>
}
