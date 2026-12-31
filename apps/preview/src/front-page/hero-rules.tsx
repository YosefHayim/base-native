const EDGE = 'transparent,#000 14%,#000 86%,transparent'
const FONT = 'var(--site-font)'

const rules = [
  // The top bar lies over the page, so the title starts under it.
  `#front-hero{display:flex;flex-direction:column;padding:68px 24px 0;text-align:center;font-family:${FONT};color:var(--tm-foreground)}`,
  '#front-hero h1,#front-hero p{margin:0;padding:0}',
  '#front-hero h1{font-size:clamp(36px,3.4vw,48px);line-height:1.06;letter-spacing:-.045em;font-weight:600;text-wrap:balance}',
  '#front-introduction{margin-top:4px!important;font-size:16px;line-height:24px;color:var(--tm-mutedForeground);text-wrap:balance}',
  '#front-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:10px}',

  '#front-assistants{display:grid;grid-template-columns:minmax(0,1fr);width:100%;max-width:960px;margin:6px auto 8px}',
  '#front-assistants p{font-size:13px;line-height:20px;color:var(--tm-mutedForeground)}',
  `#front-assistants-row{position:relative;min-width:0;-webkit-mask:linear-gradient(90deg,${EDGE});mask:linear-gradient(90deg,${EDGE})}`,
  '#front-assistants-row>i{position:absolute;top:0;bottom:0;width:13%;pointer-events:none;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}',
  '#front-assistants-row>i:nth-of-type(1){left:0;-webkit-mask:linear-gradient(90deg,#000 30%,transparent);mask:linear-gradient(90deg,#000 30%,transparent)}',
  '#front-assistants-row>i:nth-of-type(2){right:0;-webkit-mask:linear-gradient(270deg,#000 30%,transparent);mask:linear-gradient(270deg,#000 30%,transparent)}',
  '.front-assistant{display:flex;align-items:center;gap:9px;font-size:16px;font-weight:500;white-space:nowrap;height:32px}',

  // The stage is dark in both themes, so the light on it can be seen. There is
  // one light: it comes from above the phone and leans towards the pointer.
  '#front-bench{--light-x:50%;--light-y:20%;--turn:0deg;--lean:0deg;position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,300px) auto minmax(0,300px);justify-content:space-between;align-items:stretch;gap:32px;width:100%;box-sizing:border-box;max-width:1100px;margin:0 auto;padding:28px;border-radius:32px;overflow:clip;background:#08090c;color:var(--tm-foreground);text-align:start;box-shadow:inset 0 1px 0 #ffffff29,0 40px 80px -40px color-mix(in srgb,var(--tm-primary) 60%,#000)}',
  '#front-bench::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(640px circle at var(--light-x) var(--light-y),color-mix(in srgb,var(--tm-primary) 55%,transparent),transparent 70%),radial-gradient(360px 420px at 50% 62%,color-mix(in srgb,var(--tm-primary) 75%,transparent),transparent 72%)}',

  '#front-sparks{position:absolute;inset:0;z-index:2;pointer-events:none}',
  '#front-sparks>i{position:absolute;top:-9px;left:-9px;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--tm-primary) 40%,#fff) 0 12%,var(--tm-primary) 42%,transparent 72%);box-shadow:0 0 24px 8px color-mix(in srgb,var(--tm-primary) 70%,transparent)}',

  '.front-side{display:flex;flex-direction:column;justify-content:space-between;gap:20px;min-width:0}',
  '.front-side p{font-size:13px;font-weight:500;color:var(--tm-mutedForeground)}',
  '.front-group{display:flex;flex-direction:column;align-items:stretch;gap:10px}',
  // Both columns start at the top of the phone and end at its foot. The keys
  // share whatever height the slider leaves them.
  '.front-side p{margin:0;line-height:18px}',
  '#front-feels{flex:1;gap:10px}',
  '.front-key{flex:1;display:grid;align-content:center}',
  '@media (width >= 620px){.front-side{gap:8px}}',
  '#front-color{align-items:center;gap:4px}',
  '#front-color>p{align-self:flex-start}',
  '#front-finish{align-items:stretch;gap:4px}',
  '#front-finish>div:not(.front-switch){align-self:flex-start}',
  '#front-screens{display:grid;justify-items:start}',
  '#front-middle{display:grid;justify-items:center;align-content:start;perspective:1400px}',
  '#front-phone{transform:rotateY(var(--turn)) rotateX(var(--lean));transition:transform .25s ease-out;text-align:start}',
  '.front-colors{display:flex;justify-content:space-between;width:100%}',
  '.front-colors button{width:44px;height:44px;padding:0;border:2px solid transparent;border-radius:50%;background:currentColor;background-clip:content-box;box-shadow:inset 0 0 0 3px #08090c;cursor:pointer;transition:transform .15s}',
  '.front-colors button:hover{transform:scale(1.12)}',
  '.front-colors button[aria-pressed=true]{border-color:#fff}',
  '.front-colors button:focus-visible{outline:2px solid #fff;outline-offset:2px}',
  '.front-switch{display:flex;align-items:center;justify-content:space-between;width:100%;height:32px}',

  '@media (width < 1000px){#front-bench{grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding:28px;gap:28px}#front-middle{grid-column:1/-1;grid-row:1}}',

  // On a phone the colors come first, so a thumb can press at once, and the
  // phone they change stands right under them.
  '@media (width < 620px){#front-hero{padding:72px 12px 0}#front-introduction{font-size:16px;line-height:24px}#front-actions{order:1;margin:16px 0 0}#front-assistants{margin:8px auto 10px}#front-bench{display:flex;flex-direction:column;align-items:center;padding:16px;gap:18px}.front-side{display:contents}.front-group,#front-pay,#front-screens{width:100%;max-width:300px}#front-screens{order:-2;justify-items:center}.front-key{flex:none}#front-color{display:contents}#front-color>p{display:none}#front-color>.front-colors{order:-3;width:100%;max-width:300px}#front-middle{order:-2}#front-color>div:not(.front-colors){order:-1}}',
  // The first line of the title just fits a phone 412 wide, but not in every font
  // that stands in for ours: the page jumped when the letters came. So on large
  // phones the title always breaks at the same place, whatever its letters are.
  // Below 400 it takes three lines in ours and in all of those.
  '@media (400px <= width < 620px){#front-hero h1{margin-inline:-12px;white-space:nowrap}#front-hero h1 span{display:block}}',
  // The page arrives in pieces, and a phone shows the buttons below the stage.
  // Both wait until the part after them is here, so nothing jumps.
  '#front-hero:not(:has(~ #front-below)) :is(#front-actions,#front-bench){visibility:hidden}',
  '@media (prefers-reduced-motion:reduce){#front-phone{transform:none;transition:none}}',
]

export function HeroRules() {
  return <style>{rules.join('')}</style>
}
