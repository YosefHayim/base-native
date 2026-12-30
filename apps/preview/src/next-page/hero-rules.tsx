const EDGE = 'transparent,#000 14%,#000 86%,transparent'
const FONT = 'var(--site-font)'

const rules = [
  // The top bar lies over the page, so the title starts under it.
  `#next-hero{padding:74px 24px 0;text-align:center;font-family:${FONT};color:var(--tm-foreground)}`,
  '#next-hero h1,#next-hero p{margin:0;padding:0}',
  '#next-hero h1{font-size:clamp(36px,4vw,56px);line-height:1.06;letter-spacing:-.045em;font-weight:600;text-wrap:balance}',
  '#next-introduction{margin-top:8px!important;font-size:17px;line-height:26px;color:var(--tm-mutedForeground);text-wrap:balance}',
  '#next-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:16px}',

  '#next-assistants{display:flex;align-items:center;justify-content:center;gap:28px;max-width:1240px;margin:14px auto 12px}',
  '#next-assistants p{flex:none;font-size:14px;color:var(--tm-mutedForeground)}',
  `#next-assistants-row{position:relative;flex:1;min-width:0;-webkit-mask:linear-gradient(90deg,${EDGE});mask:linear-gradient(90deg,${EDGE})}`,
  '#next-assistants-row>i{position:absolute;top:0;bottom:0;width:13%;pointer-events:none;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}',
  '#next-assistants-row>i:nth-of-type(1){left:0;-webkit-mask:linear-gradient(90deg,#000 30%,transparent);mask:linear-gradient(90deg,#000 30%,transparent)}',
  '#next-assistants-row>i:nth-of-type(2){right:0;-webkit-mask:linear-gradient(270deg,#000 30%,transparent);mask:linear-gradient(270deg,#000 30%,transparent)}',
  '.next-assistant{display:flex;align-items:center;gap:9px;font-size:16px;font-weight:500;white-space:nowrap;height:32px}',

  // The stage is dark in both themes, so the light on it can be seen.
  '#next-bench{--light-x:50%;--light-y:30%;--turn:0deg;--lean:0deg;position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:32px;align-items:center;max-width:1240px;margin:0 auto;padding:18px 40px;border-radius:28px;overflow:clip;background:#0b0c0f;color:var(--tm-foreground);text-align:start;box-shadow:inset 0 1px 0 #ffffff1f,0 30px 70px -30px #0008}',
  '#next-bench::before{content:"";position:absolute;inset:0;z-index:-1;opacity:var(--strength);background:radial-gradient(520px circle at var(--light-x) var(--light-y),color-mix(in srgb,var(--tm-primary) 70%,transparent),transparent 70%),radial-gradient(420px 130px at 50% 92%,color-mix(in srgb,var(--tm-primary) 80%,transparent),transparent)}',
  '.next-side{display:grid;gap:14px;width:100%;max-width:300px}',
  '#next-look{justify-self:end}',
  '.next-side p{font-size:13px;font-weight:500;color:var(--tm-mutedForeground)}',
  '.next-group{display:grid;gap:14px}',
  '.next-feels{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px}',
  '#next-middle{display:grid;justify-items:center;gap:18px;perspective:1400px}',
  '#next-phone{transform:rotateY(var(--turn)) rotateX(var(--lean));transition:transform .25s ease-out;text-align:start}',
  '.next-colors{display:flex;gap:6px}',
  '.next-colors button{width:40px;height:40px;padding:0;border:2px solid transparent;border-radius:50%;background:currentColor;background-clip:content-box;box-shadow:inset 0 0 0 3px #0b0c0f;cursor:pointer;transition:transform .15s}',
  '.next-colors button:hover{transform:scale(1.12)}',
  '.next-colors button[aria-pressed=true]{border-color:#fff}',
  '.next-colors button:focus-visible{outline:2px solid #fff;outline-offset:2px}',
  '.next-switch{display:flex;align-items:center;justify-content:space-between}',
  '.next-pair{display:flex;align-items:center;justify-content:space-between;gap:12px}',

  '@media (width < 1000px){#next-bench{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;padding:28px}#next-middle{grid-column:1/-1;grid-row:1}#next-look{justify-self:start}}',
  '@media (width < 860px){#next-assistants{flex-direction:column;gap:6px}#next-assistants-row{width:100%;flex:none}}',
  '@media (width < 620px){#next-hero{padding:72px 12px 0}#next-introduction{font-size:16px;line-height:25px}#next-bench{grid-template-columns:minmax(0,1fr);padding:22px 16px;justify-items:center}#next-look{justify-self:center}}',
  // On a phone the colors stand right under the screen they change.
  '@media (width < 620px){.next-side{display:contents}.next-side>*{width:100%;max-width:300px}#next-middle{order:-3}#next-screens{order:-2}#next-color{order:-1}}',
  '@media (prefers-reduced-motion:reduce){#next-phone{transform:none;transition:none}}',
]

export function HeroRules() {
  return <style>{rules.join('')}</style>
}
