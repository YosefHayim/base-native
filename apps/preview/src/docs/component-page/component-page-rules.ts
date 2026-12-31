// What React Native styles can't say: sticky, blur, gradients, grids, movement
// and rules for parts that a page shows many times.

const MOVE = 'cubic-bezier(0.22,0.8,0.24,1)'

const STAGE_HEIGHT =
  'clamp(640px,calc(100dvh - 112px - var(--news-height)),940px)'
const SHEET_HEIGHT = 'min(340px,40dvh)'

const TIP_LOOK = [
  'content:attr(aria-label)',
  'position:absolute',
  'z-index:40',
  'left:50%',
  'padding:5px 9px',
  'border-radius:8px',
  'background:var(--tm-foreground)',
  'color:var(--tm-background)',
  'font:500 12px/16px var(--site-font)',
  'white-space:nowrap',
  'opacity:0',
  'pointer-events:none',
  'transform:translate(-50%,4px)',
  'transition:opacity .16s,transform .16s',
].join(';')

const signs = '[data-testid=website-signs] a'
const dockSigns = '#stage-dock [aria-label]:is(button,[role=button])'

const phoneCodeSign = '#stage-phone-code [aria-label]:is(button,[role=button])'
const allSigns = `:is(${signs},${dockSigns},${phoneCodeSign})`

const tipRules = [
  `${allSigns}::after{${TIP_LOOK}}`,
  `${dockSigns}::after{bottom:calc(100% + 10px)}`,
  `${phoneCodeSign}::after{top:calc(100% + 6px)}`,
  `#docs-top-bar ${signs}::after{top:calc(100% + 2px)}`,
  `#docs-footer ${signs}::after{bottom:calc(100% + 2px)}`,
  `@media (hover:hover){${allSigns}:hover::after{opacity:1;transform:translate(-50%,0)}}`,
  `${allSigns}:focus-visible::after{opacity:1;transform:translate(-50%,0)}`,
]

const listRules = [
  `#docs-list{transition:opacity .24s,transform .3s ${MOVE},visibility .3s}`,
  // 12 pixels at the end belong to the scrollbar, in a drawer of any width too.
  '#docs-list{container-type:inline-size}',
  '#docs-list-groups>*{width:calc(100cqi - 12px)}',
]

// Screens show a very soft gradient in steps, which look like stripes. A grain
// that nobody sees by itself breaks them up.
const GRAIN = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240">',
  '<filter id="grain" x="0" y="0" width="100%" height="100%">',
  '<feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch"/>',
  '<feColorMatrix values=".33 .33 .33 0 0 .33 .33 .33 0 0 .33 .33 .33 0 0 0 0 0 0 1"/>',
  '</filter>',
  '<rect width="240" height="240" filter="url(#grain)"/>',
  '</svg>',
].join('')

const stageRules = [
  `#preview{overflow:clip;isolation:isolate;min-height:${STAGE_HEIGHT}}`,
  '#stage-light{background:radial-gradient(62% 74% at 58% 34%,var(--docs-wallLight) 0%,transparent 72%),linear-gradient(100deg,var(--docs-wallEdge) 0%,transparent 34%,transparent 78%,var(--docs-wallEdge) 100%)}',
  // One wide beam from the upper left. It is pushed up and not placed higher: the
  // stage grows while a slow page arrives, and the browser would call it a jump.
  '#stage-beam{translate:0 -20%;background:linear-gradient(180deg,var(--docs-beam),transparent 88%);filter:blur(34px);transform:skewX(-24deg)}',
  '#stage-floor{background:radial-gradient(58% 120% at 60% 0%,var(--docs-floorNear),transparent 80%),linear-gradient(180deg,var(--docs-floorFar),transparent 82%);mask-image:linear-gradient(180deg,transparent,#000 26%)}',
  '#stage-end{background:linear-gradient(180deg,transparent,var(--tm-background))}',
  // The grain is no background: Google would take it for the main picture of the
  // page, and say that a page nobody waits for appears late.
  `#stage-light::after{content:"";position:absolute;inset:0;border:0 solid;border-image:url("data:image/svg+xml,${encodeURIComponent(GRAIN)}") 0 fill/0 repeat;mix-blend-mode:overlay;opacity:.07}`,
  '#stage-description{text-wrap:pretty}',
  // A window narrower than the measured one wraps more lines, and then scrolls.
  '#stage-window-screen{overflow:auto}',
  // Room for three lines, so the phone below stands at the same place on almost
  // every page.
  '@media (width < 960px){#stage-description{min-height:3lh}}',
  // A slow page is drawn while the rest of it still arrives. The phones are only
  // seen once EarlyFit has given them their size, or they would jump into it. The
  // same goes for the box around them.
  '@media (scripting:enabled){#stage-object:has([data-testid=waiting-phones]),[data-testid=waiting-piece]{visibility:hidden}}',
  // A row that arrives in parts grows with each of them, which also moves the
  // lower edge of the stage. So the facts and the buttons in the heading are seen
  // once the middle has started to arrive. The phones with their switch
  // (#stage-object) and the lower edge are seen once the bar below them (the
  // dock) is there. Until then the stage fades out, because that moves nothing.
  '#preview:not(:has(#stage-dock)){mask-image:linear-gradient(180deg,#000 calc(100% - 110px),transparent)}',
  '#preview:not(:has(#stage-middle)) :is(#facts-in-heading,#stage-actions),#preview:not(:has(#stage-dock)) :is(#stage-floor,#stage-end,#stage-object){visibility:hidden}',
  // The picture of all the stage, which fades when the theme changes.
  '#stage-pictures:has(#preview){z-index:4}',
  // Until the page knows what was chosen: see early-choices.web.tsx. On a slow
  // connection the light breathes meanwhile.
  '[data-waits-for-choices] :is(#stage-middle,#stage-dock){visibility:hidden}',
  '[data-waits-for-choices] #stage-beam{animation:stageWait 1.8s ease-in-out .6s infinite alternate}',
  '@keyframes stageWait{to{opacity:.35}}',
  '#stage-code [data-testid=code]{white-space:pre}',
  '#stage-code [data-testid=changed-line]{animation:codeChange 1.8s ease-out forwards}',
  '@keyframes codeChange{0%,45%{opacity:1}100%{opacity:0}}',
  // The code lies over the component, so neither of them moves the other.
  '#stage-middle{display:grid;grid-template:1fr/minmax(0,1fr)}',
  '#stage-middle>*{grid-area:1/1}',
  '#stage-dock{position:sticky;bottom:16px;backdrop-filter:blur(24px) saturate(1.4)}',
  // In a narrow window it would hide the component, so it stands below it. Only
  // the settings need it beside them.
  '@media (width < 640px){#preview:not(:has(#stage-settings-place)) #stage-dock{position:relative;bottom:auto}}',
  `[data-testid=segment-thumb]{transition:transform .34s ${MOVE},width .34s ${MOVE}}`,
  '#stage-phone-switch{backdrop-filter:blur(24px) saturate(1.4)}',
  // Where two phones don't fit, they slide sideways and stop in the middle.
  '#stage-phones{scroll-snap-type:x mandatory;scrollbar-width:none}',
  '#stage-phones [data-testid=stage-phone]{scroll-snap-align:center}',
  // It finds its columns once it is measured. Nobody sees that, but the browser
  // counts it as a jump of the page.
  '#stage-phones [data-testid=covered-screen]{visibility:hidden}',
  // The words are as wide beside a phone as above a component, so they stay
  // where they are when the device changes.
  '@media (width >= 1280px) or (1000px <= width < 1180px){#stage-words{max-width:312px}#stage-actions{max-width:334px}}',
  '@media (width >= 1380px){#stage-words{max-width:350px}}',
  // A phone stands beside the words, so it can be as tall as the stage.
  '@media (width >= 1280px) or (1000px <= width < 1180px){#stage-heading-beside{position:absolute;top:28px;inset-inline:304px 32px}}',
  '@media (1000px <= width < 1180px){#stage-heading-beside{inset-inline:32px}}',
  // Between the words and the command box there is only room for the names.
  '@media (1000px <= width < 1380px){#stage-phone-switch svg{display:none}}',
]

// The settings glide in over free room. Where they need more, everything on the
// middle axis glides aside with them. See arrangeSettings.
const settingsRules = [
  `#stage-settings{backdrop-filter:blur(24px);animation:settingsEnter .36s ${MOVE}}`,
  '@keyframes settingsEnter{from{opacity:0;transform:translateX(40px)}}',
  '#stage-settings-with-more{mask-image:linear-gradient(#000 calc(100% - 56px),transparent)}',
  `#stage-glide,#stage-dock{transition:transform .36s ${MOVE},bottom .36s ${MOVE}}`,
  '@media (width >= 960px){#stage-glide{transform:translateX(var(--stage-shift,0px)) scale(var(--stage-scale,1))}#stage-dock{transform:translateX(var(--stage-shift,0px))}}',
  '@media (width >= 960px){#stage-settings-place{top:var(--settings-top,120px);bottom:var(--settings-end,96px)}#stage-settings{position:sticky;top:16px;max-height:var(--settings-height,480px)}}',
  // In a narrow window they get a place of their own above the bar. The stage
  // grows by exactly that much, so nothing above it moves.
  `@media (width < 960px){#stage-inner>#stage-settings-place{position:sticky;inset-inline-end:auto;z-index:2;height:${SHEET_HEIGHT};bottom:calc(var(--dock-height,54px) + 26px)}#stage-settings{margin-top:auto;max-height:100%}}`,
  `@media (width < 960px){#preview:has(#stage-settings-place){min-height:calc(${STAGE_HEIGHT} + ${SHEET_HEIGHT} + 20px)}}`,
  `@media (width < 640px){#preview:has(#stage-settings-place){min-height:calc(${STAGE_HEIGHT} + ${SHEET_HEIGHT} + 16px)}}`,
  '@media (width < 960px){@keyframes settingsEnter{from{opacity:0;transform:translateY(40px)}}}',
]

const barRules = [
  '#section-bar{position:sticky;top:0;z-index:10;background:color-mix(in srgb,var(--tm-background) 88%,transparent);backdrop-filter:blur(18px) saturate(1.4)}',
  '#section-links{scrollbar-width:none}',
  `#section-marker{transition:transform .46s ${MOVE},width .46s ${MOVE}}`,
  `#section-title{transition:max-width .4s ${MOVE},margin .4s ${MOVE},opacity .3s}`,
  // The key that leads to a section shows while the mouse is over its name.
  '#section-links a::after{content:attr(aria-keyshortcuts);position:absolute;top:5px;inset-inline-end:-12px;color:var(--tm-mutedForeground);font:500 10px/12px var(--site-font);opacity:0;transition:opacity .16s}',
  '@media (hover:hover){#section-links a:hover::after{opacity:1}}',
  '#installation,#usage,#examples,#answers,#api-reference,#similar{scroll-margin-top:52px}',
  '#docs-scroller{overscroll-behavior:none}',
]

// The tiles of the examples, for every window. See example-cell-width.ts.
const sampleRules = [
  '[data-testid^=example-cell-]{width:100%}',
  '[data-testid=example-cell-gallery]{width:50%}',
  '@media (width >= 640px){[data-testid=example-cell-third],[data-testid=example-cell-gallery]{width:33.333%}[data-testid=example-cell-half],[data-testid=example-cell-quarter]{width:50%}}',
  '@media (width >= 1240px){[data-testid=example-cell-quarter]{width:25%}}',
]

const pageEndRules = [
  '@media (width >= 960px){#installation{flex:5 1 0}#usage{flex:6 1 0}}',
  // Every example stands on a small stage of its own.
  '#examples [data-testid=example-well]{background:radial-gradient(70% 90% at 50% 20%,var(--docs-exampleLight),transparent 78%),var(--docs-exampleWall)}',
  // The question stands beside its answer, on the column of the setting names.
  '@media (width >= 960px){#answers [data-testid=answer]{display:grid;grid-template-columns:minmax(0,26fr) minmax(0,74fr);column-gap:20px}}',
  '#answers [data-testid=answer-words]{text-wrap:pretty}',
  '#api-reference [data-testid=setting],#api-reference [data-testid=setting-names]{display:grid;grid-template-columns:minmax(0,26fr) minmax(0,55fr) minmax(0,19fr);column-gap:20px}',
  '@media (hover:hover){#api-reference [data-testid=setting]:hover{background:var(--docs-stage)}}',
  '@media (width < 640px){#api-reference [data-testid=setting]{grid-template-columns:minmax(0,1fr);row-gap:4px}#api-reference [data-testid=setting-names]{display:none}}',
  '#similar-components{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}',
  '@media (width < 1320px){#similar-components{grid-template-columns:repeat(2,minmax(0,1fr))}}',
  '@media (width < 560px){#similar-components{grid-template-columns:minmax(0,1fr)}}',
  `#similar-components>a{transition:box-shadow .2s,transform .3s ${MOVE}}`,
  '@media (hover:hover){#similar-components>a:hover{box-shadow:var(--docs-sheetShadow);transform:translateY(-3px)}}',
]

export const componentPageRules = [
  ...tipRules,
  ...listRules,
  ...stageRules,
  ...settingsRules,
  ...barRules,
  ...sampleRules,
  ...pageEndRules,
]
