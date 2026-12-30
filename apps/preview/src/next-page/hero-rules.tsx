const EDGE = 'transparent,#000 14%,#000 86%,transparent'
const FONT = 'var(--site-font)'

const rules = [
  // The top bar lies over the page, so the title starts under it.
  `#next-hero{display:flex;flex-direction:column;padding:68px 24px 0;text-align:center;font-family:${FONT};color:var(--tm-foreground)}`,
  '#next-hero h1,#next-hero p{margin:0;padding:0}',
  '#next-hero h1{font-size:clamp(36px,3.4vw,48px);line-height:1.06;letter-spacing:-.045em;font-weight:600;text-wrap:balance}',
  '#next-introduction{margin-top:4px!important;font-size:16px;line-height:24px;color:var(--tm-mutedForeground);text-wrap:balance}',
  '#next-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:10px}',

  '#next-assistants{display:grid;grid-template-columns:minmax(0,1fr);width:100%;max-width:960px;margin:6px auto 8px}',
  '#next-assistants p{font-size:13px;line-height:20px;color:var(--tm-mutedForeground)}',
  `#next-assistants-row{position:relative;min-width:0;-webkit-mask:linear-gradient(90deg,${EDGE});mask:linear-gradient(90deg,${EDGE})}`,
  '#next-assistants-row>i{position:absolute;top:0;bottom:0;width:13%;pointer-events:none;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}',
  '#next-assistants-row>i:nth-of-type(1){left:0;-webkit-mask:linear-gradient(90deg,#000 30%,transparent);mask:linear-gradient(90deg,#000 30%,transparent)}',
  '#next-assistants-row>i:nth-of-type(2){right:0;-webkit-mask:linear-gradient(270deg,#000 30%,transparent);mask:linear-gradient(270deg,#000 30%,transparent)}',
  '.next-assistant{display:flex;align-items:center;gap:9px;font-size:16px;font-weight:500;white-space:nowrap;height:32px}',

  // The stage is dark in both themes, so the light on it can be seen. There is
  // one light: it comes from above the phone and leans towards the pointer.
  '#next-bench{--light-x:50%;--light-y:20%;--turn:0deg;--lean:0deg;position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,300px) auto minmax(0,300px);justify-content:space-between;align-items:stretch;gap:32px;width:100%;box-sizing:border-box;max-width:1100px;margin:0 auto;padding:28px;border-radius:32px;overflow:clip;background:#08090c;color:var(--tm-foreground);text-align:start;box-shadow:inset 0 1px 0 #ffffff29,0 40px 80px -40px color-mix(in srgb,var(--tm-primary) 60%,#000)}',
  '#next-bench::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(640px circle at var(--light-x) var(--light-y),color-mix(in srgb,var(--tm-primary) 55%,transparent),transparent 70%),radial-gradient(360px 420px at 50% 62%,color-mix(in srgb,var(--tm-primary) 75%,transparent),transparent 72%)}',

  '#next-sparks{position:absolute;inset:0;z-index:2;pointer-events:none}',
  '#next-sparks>i{position:absolute;top:-9px;left:-9px;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--tm-primary) 40%,#fff) 0 12%,var(--tm-primary) 42%,transparent 72%);box-shadow:0 0 24px 8px color-mix(in srgb,var(--tm-primary) 70%,transparent)}',

  '.next-side{display:flex;flex-direction:column;justify-content:space-between;gap:20px;min-width:0}',
  '.next-side p{font-size:13px;font-weight:500;color:var(--tm-mutedForeground)}',
  '.next-group{display:flex;flex-direction:column;align-items:stretch;gap:10px}',
  // Both columns start at the top of the phone and end at its foot. The keys
  // share whatever height the slider leaves them.
  '.next-side p{margin:0;line-height:18px}',
  '#next-feels{flex:1;gap:10px}',
  '.next-key{flex:1;display:grid;align-content:center}',
  '@media (width >= 620px){.next-side{gap:8px}}',
  '#next-color{align-items:center;gap:4px}',
  '#next-color>p{align-self:flex-start}',
  '#next-finish{align-items:stretch;gap:4px}',
  '#next-finish>div:not(.next-switch){align-self:flex-start}',
  '#next-screens{display:grid;justify-items:start}',
  '#next-middle{display:grid;justify-items:center;align-content:start;perspective:1400px}',
  '#next-phone{transform:rotateY(var(--turn)) rotateX(var(--lean));transition:transform .25s ease-out;text-align:start}',
  '.next-colors{display:flex;justify-content:space-between;width:100%}',
  '.next-colors button{width:44px;height:44px;padding:0;border:2px solid transparent;border-radius:50%;background:currentColor;background-clip:content-box;box-shadow:inset 0 0 0 3px #08090c;cursor:pointer;transition:transform .15s}',
  '.next-colors button:hover{transform:scale(1.12)}',
  '.next-colors button[aria-pressed=true]{border-color:#fff}',
  '.next-colors button:focus-visible{outline:2px solid #fff;outline-offset:2px}',
  '.next-switch{display:flex;align-items:center;justify-content:space-between;width:100%;height:32px}',

  '@media (width < 1000px){#next-bench{grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding:28px;gap:28px}#next-middle{grid-column:1/-1;grid-row:1}}',

  // On a phone the colors come first, so a thumb can press at once, and the
  // phone they change stands right under them.
  '@media (width < 620px){#next-hero{padding:72px 12px 0}#next-introduction{font-size:16px;line-height:24px}#next-actions{order:1;margin:16px 0 0}#next-assistants{margin:8px auto 10px}#next-bench{display:flex;flex-direction:column;align-items:center;padding:16px;gap:18px}.next-side{display:contents}.next-group,#next-pay,#next-screens{width:100%;max-width:300px}#next-screens{order:-2;justify-items:center}.next-key{flex:none}#next-color{display:contents}#next-color>p{display:none}#next-color>.next-colors{order:-3;width:100%;max-width:300px}#next-middle{order:-2}#next-color>div:not(.next-colors){order:-1}}',
  '@media (prefers-reduced-motion:reduce){#next-phone{transform:none;transition:none}}',
]

export function HeroRules() {
  return <style>{rules.join('')}</style>
}
