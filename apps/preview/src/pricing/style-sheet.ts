import { SCROLLER_ID } from '@/docs/section-glide'
import { PHONE_HEIGHT, PHONE_WIDTH } from '@/home/phone-device'

const TOP_BAR = 60
const ROOM_ABOVE_OPEN_PHONE = 74
const ROOM_AROUND_OPEN_PHONE = 168
const LOWEST_WINDOW = 480
const HIGHEST_WINDOW = 1400
const HEIGHT_STEP = 20
const MOVE = 'cubic-bezier(.2,.85,.2,1)'

interface StageRoom {
  // Above the phones stand the words, below them the names and the bar.
  above: number
  below: number
  smallest: number
  largest: number
  largestOpen: number
}

const windowRoom: StageRoom = {
  above: 222,
  below: 132,
  smallest: 0.64,
  largest: 1.3,
  largestOpen: 1.4,
}

const phoneRoom: StageRoom = {
  above: 228,
  below: 164,
  smallest: 0.74,
  largest: 1.05,
  largestOpen: 1.22,
}

// The phones are as large as the height of the page allows. The line with news
// above the header takes some of the window, so the window isn't what counts.
function writePhoneSizes(room: StageRoom) {
  const rules: string[] = []
  const stepCount = (HIGHEST_WINDOW - LOWEST_WINDOW) / HEIGHT_STEP

  for (const step of new Array(stepCount).keys()) {
    const height = LOWEST_WINDOW + step * HEIGHT_STEP
    const fit = (height - room.above - room.below) / PHONE_HEIGHT
    const openFit = (height - ROOM_AROUND_OPEN_PHONE) / PHONE_HEIGHT
    const scale = Math.min(room.largest, Math.max(room.smallest, fit))
    const openScale = Math.min(room.largestOpen, Math.max(scale, openFit))

    rules.push(
      `@container (height >= ${height}px){#pricing-stage{--fit:${scale.toFixed(3)};--open:${openScale.toFixed(3)}}}`,
    )
  }

  return rules.join('\n')
}

export const pricingStyleSheet = `
#${SCROLLER_ID}:has(#pricing-page){container-type:size}
@property --yours{syntax:'<color>';inherits:true;initial-value:#2b50e2}
#pricing-page{--letter-ground:color-mix(in oklab,var(--yours) 16%,var(--tm-background));--ink:var(--yours);--tint:5%;color:var(--tm-foreground);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background-color:color-mix(in oklab,var(--yours) var(--tint),var(--docs-page))}
:root[data-theme=dark] #pricing-page{--ink:color-mix(in oklab,var(--yours) 52%,white);--tint:7%}

#pricing-stage{--fit:${windowRoom.smallest};--open:${windowRoom.smallest};--gap:46px;--above:${windowRoom.above}px;--below:${windowRoom.below}px;--step:calc(${PHONE_WIDTH}px*var(--fit) + var(--gap));position:relative;height:max(100cqh,calc(var(--above) + var(--below) + ${PHONE_HEIGHT}px*var(--fit)));overflow-x:clip}
${writePhoneSizes(windowRoom)}

#pricing-bar,#pricing-walk,#pricing-own-name input,#pricing-walk button,#pricing-price,#pricing-claim{box-sizing:border-box}
#pricing-claim{position:absolute;top:${TOP_BAR + 38}px;left:0;right:0;padding-inline:24px;text-align:center;transition:opacity .35s,transform .5s ${MOVE}}
#pricing-claim h1{margin:0;font-size:clamp(34px,4.1vw,60px);font-weight:600;letter-spacing:-.045em;line-height:1.04;text-wrap:balance}
#pricing-claim p{margin:14px 0 0;color:var(--tm-mutedForeground);font-size:19px;letter-spacing:-.01em;line-height:28px}
#pricing-claim strong{margin-inline-start:14px;color:var(--tm-foreground);font-weight:600;white-space:nowrap}

#pricing-row{position:absolute;top:var(--above);left:0;right:0;height:calc(${PHONE_HEIGHT}px*var(--fit) + 40px);cursor:grab;outline:none;touch-action:pan-y;user-select:none;-webkit-user-select:none}
#pricing-row:active{cursor:grabbing}
#pricing-track{position:absolute;top:0;inset-inline-start:0;width:var(--step);height:100%;transform:translateX(calc(3vw - var(--gap)/2 - var(--step)))}
[dir=rtl] #pricing-track{transform:translateX(calc(var(--step) + var(--gap)/2 - 3vw))}

.pricing-place{position:absolute;top:0;inset-inline-start:calc(var(--step)*var(--place));width:var(--step);height:100%;outline:none}
/* With less motion the row doesn't move, so there is nothing to stop. */
@media (prefers-reduced-motion: reduce){
#pricing-bar #pricing-stop-row{display:none}
}
.pricing-phone{position:absolute;top:0;left:50%;width:${PHONE_WIDTH}px;height:${PHONE_HEIGHT}px;margin-left:-${PHONE_WIDTH / 2}px;transform-origin:50% 0;transform:scale(var(--fit));transition:transform .62s ${MOVE},opacity .4s;cursor:pointer}
.pricing-screen{position:absolute;top:0;left:0;display:flex;flex-direction:column;transform-origin:0 0}
.pricing-name{position:absolute;bottom:0;left:0;right:0;height:22px;margin:0;color:var(--tm-mutedForeground);font-size:14px;font-weight:500;letter-spacing:-.005em;line-height:22px;text-align:center;white-space:nowrap;transition:opacity .3s}
#pricing-row[data-open=false] .pricing-phone:hover{transform:translateY(-6px) scale(var(--fit))}
#pricing-row[data-open=false] .pricing-place:hover .pricing-name{color:var(--tm-foreground)}
.pricing-place[data-current=true] .pricing-phone::after{content:'';position:absolute;inset:-9px;border:3px solid var(--ink);border-radius:56px;pointer-events:none}
.pricing-place[data-current=true] .pricing-name{color:var(--tm-foreground)}

.pricing-side{position:absolute;top:0;left:18px;right:18px;height:calc(${PHONE_HEIGHT}px*var(--fit));display:flex;flex-direction:column;justify-content:center;transition:opacity .4s}
.pricing-side h2{margin:0;font-size:36px;font-weight:600;letter-spacing:-.04em;line-height:40px}
.pricing-side p{margin:12px 0 0;color:var(--tm-mutedForeground);font-size:16px;line-height:24px;text-wrap:pretty}

#pricing-stage[data-open=true] #pricing-row{z-index:3;cursor:default;touch-action:auto}
#pricing-stage[data-open=true] #pricing-claim{opacity:0;transform:translateY(-14px);pointer-events:none}
#pricing-stage[data-open=true] .pricing-name{opacity:0}
#pricing-stage[data-open=true] .pricing-side{opacity:.12}
#pricing-stage[data-open=true] .pricing-phone{opacity:.24;cursor:default}
#pricing-stage[data-open=true] .pricing-place[data-beside=before] .pricing-phone{transform:translateX(-86px) scale(var(--fit))}
#pricing-stage[data-open=true] .pricing-place[data-beside=after] .pricing-phone{transform:translateX(86px) scale(var(--fit))}
.pricing-place[data-open=true]{z-index:2}
#pricing-stage[data-open=true] .pricing-place[data-open=true] .pricing-phone{opacity:1;transform:translateY(calc(${ROOM_ABOVE_OPEN_PHONE}px - var(--above))) scale(var(--open));user-select:text;-webkit-user-select:text}

#pricing-bar,#pricing-walk{position:absolute;left:50%;bottom:20px;z-index:4;display:flex;align-items:center;background:var(--tm-background);box-shadow:0 0 0 1px color-mix(in oklab,var(--tm-foreground) 8%,transparent),0 12px 32px -10px rgb(0 0 0/.22);transform:translateX(-50%);transition:opacity .35s,transform .5s ${MOVE},translate .5s ${MOVE},visibility 0s}
#pricing-bar{gap:18px;height:60px;padding:8px 8px 8px 12px;border-radius:20px}
#pricing-stage[data-open=true] #pricing-bar,#pricing-stage[data-open=false] #pricing-walk{opacity:0;visibility:hidden;transform:translate(-50%,24px);transition:opacity .25s,transform .4s,visibility 0s .3s}
#pricing-own-name{display:flex;align-items:center;gap:10px}
#pricing-own-name input{width:196px;height:40px;padding:0 10px;border:0;border-radius:10px;background:transparent;color:var(--tm-foreground);font-family:inherit;font-size:17px;font-weight:600;letter-spacing:-.015em;outline:none;transition:background .2s,box-shadow .2s;background:var(--tm-accent)}
#pricing-own-name input::placeholder{color:var(--tm-mutedForeground);font-weight:500;opacity:1}
#pricing-own-name input:hover{box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--tm-foreground) 16%,transparent)}
#pricing-own-name input:focus-visible{box-shadow:0 0 0 2px var(--ink)}
#pricing-colors{display:flex;margin:0;padding:0 6px;border:0}
.pricing-color{position:relative;width:32px;height:40px;padding:0;border:0;background:none;cursor:pointer;outline:none}
.pricing-color::before{content:'';position:absolute;top:9px;left:5px;width:22px;height:22px;border-radius:50%;background:var(--color);transition:transform .25s ${MOVE}}
.pricing-color::after{content:'';position:absolute;top:5px;left:1px;width:26px;height:26px;border:2px solid var(--color);border-radius:50%;opacity:0;transform:scale(.7);transition:opacity .2s,transform .25s ${MOVE}}
.pricing-color:hover::before{transform:scale(1.14)}
.pricing-color[aria-checked=true]::before{transform:scale(.86)}
.pricing-color[aria-checked=true]::after,.pricing-color:focus-visible::after{opacity:1;transform:none}

#pricing-walk{bottom:calc(100% - 100cqh + 20px);gap:4px;height:60px;padding:8px;border-radius:20px}
#pricing-walk button,#pricing-stop-row{display:flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border:0;border-radius:13px;background:none;color:var(--tm-foreground);cursor:pointer;transition:background .2s}
#pricing-walk button:hover,#pricing-stop-row:hover{background:var(--tm-accent)}
#pricing-walk button:focus-visible,#pricing-stop-row:focus-visible{outline:2px solid var(--ink);outline-offset:-2px}
#pricing-stop-row{margin-inline:-12px -8px}
#pricing-walk #pricing-next-screen{background:var(--yours);color:#fff}
[dir=rtl] #pricing-walk svg{transform:scaleX(-1)}
#pricing-walk-name{width:196px;text-align:center}
#pricing-walk-name b{display:block;overflow:hidden;font-size:16px;font-weight:600;letter-spacing:-.015em;line-height:21px;text-overflow:ellipsis;white-space:nowrap}
#pricing-walk-name span{color:var(--tm-mutedForeground);font-size:13px;font-variant-numeric:tabular-nums;line-height:18px}
#pricing-walk-line{width:1px;height:28px;margin:0 6px;background:var(--tm-border)}

html[data-taking-color]::view-transition-old(root),html[data-taking-color]::view-transition-new(root){animation:none;mix-blend-mode:normal}
html[data-taking-color]::view-transition-old(root){z-index:0}
html[data-taking-color]::view-transition-new(root){z-index:1}

#pricing-buy{display:grid;grid-template-columns:minmax(0,1fr) 420px;gap:56px 96px;max-width:1120px;margin:0 auto;padding:128px 40px 0}
#pricing-buy h2,#pricing-questions h2{margin:0;font-size:clamp(32px,3.6vw,50px);font-weight:600;letter-spacing:-.04em;line-height:1.06;text-wrap:balance}
#pricing-buy>h2{grid-column:1/-1;max-width:760px}
#pricing-lines{margin:0;padding:0;list-style:none}
#pricing-lines li{display:grid;grid-template-columns:26px 1fr;gap:0 18px;padding:21px 0;border-top:1px solid color-mix(in oklab,var(--tm-foreground) 10%,transparent)}
#pricing-lines li:first-child{padding-top:0;border-top:0}
#pricing-lines h3{margin:0;font-size:19px;font-weight:600;letter-spacing:-.02em;line-height:26px}
#pricing-lines p{grid-column:2;margin:3px 0 0;color:var(--tm-mutedForeground);font-size:16px;line-height:24px;text-wrap:pretty}
#pricing-price{scroll-margin-top:${TOP_BAR + 28}px;align-self:start;padding:32px;border-radius:28px;background:var(--tm-background);box-shadow:0 0 0 1px color-mix(in oklab,var(--tm-foreground) 7%,transparent),0 24px 60px -30px rgb(0 0 0/.25)}
#pricing-amount{display:flex;align-items:flex-end;gap:14px;margin:0 0 18px}
#pricing-currency{margin:0 0 24px;color:var(--tm-mutedForeground);font-size:14px;line-height:20px}
#pricing-amount>span:first-child{margin-inline-start:-5px;color:var(--ink);font-size:104px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:-.07em;line-height:.8}
#pricing-amount b{display:block;font-size:17px;font-weight:600;line-height:22px}
#pricing-amount small{color:var(--tm-mutedForeground);font-size:15px;line-height:20px}
#pricing-legal{margin-top:18px}
#pricing-questions{display:grid;grid-template-columns:320px minmax(0,1fr);gap:24px 96px;max-width:1120px;margin:0 auto;padding:128px 40px 140px}

/* The question about cookies stands at the same place, until it is answered. */
@media (width >= 760px){
body:has(.consent-card) :is(#pricing-bar,#pricing-walk){translate:0 -72px}
}
@media (width < 1000px){
#pricing-buy{grid-template-columns:minmax(0,1fr) 360px;gap:44px 48px}
#pricing-questions{grid-template-columns:1fr}
}
@media (width < 760px){
#pricing-stage{--gap:26px;--above:${phoneRoom.above}px;--below:${phoneRoom.below}px}
#pricing-claim{top:${TOP_BAR + 22}px;padding-inline:20px}
#pricing-claim p{margin-top:10px;font-size:16px;line-height:23px;text-wrap:balance}
#pricing-claim strong{display:block;margin:0}
#pricing-track{transform:translateX(calc((100vw - var(--step))/2 - var(--step)))}
[dir=rtl] #pricing-track{transform:translateX(calc((100vw - var(--step))/-2 + var(--step)))}
#pricing-bar{left:16px;right:16px;bottom:14px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;height:auto;padding:8px 8px 6px 10px;transform:none}
#pricing-stage[data-open=true] #pricing-bar{transform:translateY(24px)}
#pricing-own-name input{width:100%;min-width:0;padding-inline:8px}
#pricing-colors{grid-row:2;grid-column:1/-1;justify-content:space-between;padding-inline:2px 56px}
#pricing-stop-row{grid-row:2;grid-column:2;justify-self:end;margin:0}
#pricing-walk-name{width:152px}
#pricing-buy{grid-template-columns:minmax(0,1fr);gap:36px;padding:72px 20px 0}
#pricing-price{margin-inline:-4px;padding:24px}
#pricing-questions{padding:80px 20px 88px}
#pricing-stage[data-open=true] .pricing-phone{opacity:.14}
}
@media (width < 760px){
${writePhoneSizes(phoneRoom)}
}
/* Where the bar doesn't fit below the phones it stands above them. */
@container (width < 760px) and (height < 834px){
#pricing-stage{--above:342px;--below:52px}
#pricing-bar{top:222px;bottom:auto}
}
`
