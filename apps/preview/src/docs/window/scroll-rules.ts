// The look of every scrollbar: thin, round and quiet, clearer under the mouse.
// The browser still does all the scrolling.

// The sheets of the website that scroll. The page itself only gets the thin bar
// of the browser: a bar of our own takes a lane of 12 pixels, which would stand
// white beside the stage, also on a Mac that lays its bar over the page.
const ownAreas =
  ':is(#docs-list-groups,#docs-found,#stage-settings-list,[data-testid=code-scroll])'

// Chromium and Safari draw a thin bar inside a wide place to grab. That needs
// ::-webkit-scrollbar, which they ignore as soon as a standard property is set.
// So only Firefox gets scrollbar-color and scrollbar-width there.
const HAS_OWN_BAR = '@supports selector(::-webkit-scrollbar)'
const HAS_ONLY_STANDARD = '@supports not selector(::-webkit-scrollbar)'

// A phone hides its own bars, and high contrast has colors of its own.
const WHO_SEES_THEM =
  '@media (hover:hover) and (pointer:fine) and (forced-colors:none)'

const lightInks =
  '--bar-quiet:rgba(24,24,27,.24);--bar-near:rgba(24,24,27,.38);--bar-pointed:rgba(24,24,27,.54);--bar-held:rgba(24,24,27,.68)'

const darkInks =
  '--bar-quiet:rgba(250,250,250,.26);--bar-near:rgba(250,250,250,.38);--bar-pointed:rgba(250,250,250,.54);--bar-held:rgba(250,250,250,.68)'

// 12 pixels to grab, 5 to see. The border is the invisible part.
const ownBarRules = [
  `${ownAreas}{scrollbar-width:auto;scrollbar-color:auto}`,
  `${ownAreas}::-webkit-scrollbar{width:12px;height:12px;background:transparent}`,
  `${ownAreas}::-webkit-scrollbar-track,${ownAreas}::-webkit-scrollbar-corner{background:transparent}`,
  // Inside a round corner the bar begins a little later.
  `${ownAreas}::-webkit-scrollbar-track:horizontal{margin:0 10px}`,
  `${ownAreas}::-webkit-scrollbar-track:vertical{margin:10px 0}`,
  `${ownAreas}::-webkit-scrollbar-button{display:none}`,
  `${ownAreas}::-webkit-scrollbar-thumb{min-width:44px;min-height:44px;border:3.5px solid transparent;border-radius:6px;background:var(--bar-ink) padding-box}`,
  `${ownAreas}::-webkit-scrollbar-thumb:hover{border-width:2.5px;background-color:var(--bar-pointed)}`,
  `${ownAreas}::-webkit-scrollbar-thumb:active{border-width:2.5px;background-color:var(--bar-held)}`,
].join('')

const standardBarRules = `${ownAreas}{scrollbar-width:thin;scrollbar-color:var(--bar-ink) transparent}`

export const scrollRules = [
  `:root,[data-theme-scope=light]{${lightInks}}`,
  `:root[data-theme=dark],[data-theme-scope=dark]{${darkInks}}`,

  // A color of its own kind can fade, so the bar gets clearer softly.
  '@property --bar-ink{syntax:"<color>";inherits:true;initial-value:transparent}',
  `${ownAreas}{--bar-ink:var(--bar-quiet);transition:--bar-ink .2s}`,
  `${ownAreas}:is(:hover,:focus-within){--bar-ink:var(--bar-near)}`,
  // An area inside another one: only the inner bar gets clearer.
  `${ownAreas}:hover:has(${ownAreas}:hover){--bar-ink:var(--bar-quiet)}`,
  // The place of the bar is always kept, so nothing moves when it comes.
  ':is(#docs-scroller,#front-page,#docs-list-groups){scrollbar-gutter:stable}',

  `${WHO_SEES_THEM}{`,
  ':where(*){scrollbar-width:thin;scrollbar-color:var(--bar-quiet) transparent}',
  `${HAS_OWN_BAR}{${ownBarRules}}${HAS_ONLY_STANDARD}{${standardBarRules}}`,
  '}',
  // A screen inside a drawn phone has no bar, like a real one.
  ':root[data-in-device] *{scrollbar-width:none!important}',
  ':root[data-in-device] ::-webkit-scrollbar{display:none}',

  // The ends of the list fade while there is more behind them. The second mask
  // keeps the bar itself whole.
  '@property --fade-top{syntax:"<length>";inherits:false;initial-value:0px}',
  '@property --fade-bottom{syntax:"<length>";inherits:false;initial-value:32px}',
  '#docs-list-groups{--bar-side:right;mask:linear-gradient(transparent,#000 var(--fade-top),#000 calc(100% - var(--fade-bottom)),transparent),linear-gradient(#000,#000) var(--bar-side)/12px 100% no-repeat}',
  '[dir=rtl] #docs-list-groups{--bar-side:left}',
  '@supports (animation-timeline:scroll()){#docs-list-groups{animation:fadeTop linear both,fadeBottom linear both;animation-timeline:scroll(self),scroll(self);animation-range:0 40px,calc(100% - 40px) 100%}}',
  '@keyframes fadeTop{from{--fade-top:0px}to{--fade-top:32px}}',
  '@keyframes fadeBottom{from{--fade-bottom:32px}to{--fade-bottom:0px}}',
]
