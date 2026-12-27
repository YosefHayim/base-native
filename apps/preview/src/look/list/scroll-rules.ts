// The look of every scrollbar: thin, round and quiet, clearer under the mouse.
// The browser still does all the scrolling.
//
// Chromium and Safari draw a thin bar inside a wide place to grab. That needs
// ::-webkit-scrollbar, which they ignore as soon as a standard property is set.
// So only Firefox gets scrollbar-color and scrollbar-width.
const HAS_OWN_BAR = '@supports selector(::-webkit-scrollbar)'
const HAS_ONLY_STANDARD = '@supports not selector(::-webkit-scrollbar)'

// A phone hides its own bars, and high contrast has colors of its own.
const WHO_SEES_THEM =
  '@media (hover:hover) and (pointer:fine) and (forced-colors:none)'

const lightInks =
  '--bar-quiet:rgba(24,24,27,.17);--bar-near:rgba(24,24,27,.34);--bar-pointed:rgba(24,24,27,.52);--bar-held:rgba(24,24,27,.66)'

const darkInks =
  '--bar-quiet:rgba(250,250,250,.17);--bar-near:rgba(250,250,250,.32);--bar-pointed:rgba(250,250,250,.5);--bar-held:rgba(250,250,250,.66)'

// 12 pixels to grab, 5 to see. The border is the invisible part.
const barRules = [
  '::-webkit-scrollbar{width:12px;height:12px;background:transparent}',
  '::-webkit-scrollbar-track,::-webkit-scrollbar-corner{background:transparent}',
  // Inside a round corner the bar begins a little later.
  '::-webkit-scrollbar-track:horizontal{margin:0 10px}::-webkit-scrollbar-track:vertical{margin:10px 0}',
  '::-webkit-scrollbar-button{display:none}',
  '::-webkit-scrollbar-thumb{min-width:44px;min-height:44px;border:3.5px solid transparent;border-radius:6px;background:var(--bar-ink) padding-box}',
  '::-webkit-scrollbar-thumb:hover{border-width:2.5px;background-color:var(--bar-pointed)}',
  '::-webkit-scrollbar-thumb:active{border-width:2.5px;background-color:var(--bar-held)}',
].join('')

const standardRules =
  '*{scrollbar-width:thin;scrollbar-color:var(--bar-ink) transparent}'

export const scrollRules = [
  `:root,[data-theme-scope=light]{${lightInks}}`,
  `:root[data-theme=dark],[data-theme-scope=dark]{${darkInks}}`,

  // A color of its own kind can fade, so the bar gets clearer softly.
  '@property --bar-ink{syntax:"<color>";inherits:true;initial-value:transparent}',
  '[data-scrolls]{--bar-ink:var(--bar-quiet);transition:--bar-ink .2s;overscroll-behavior:contain}',
  '[data-scrolls]:is(:hover,:focus-within){--bar-ink:var(--bar-near)}',
  // An area inside another one: only the inner bar gets clearer.
  '[data-scrolls]:hover:has([data-scrolls]:hover){--bar-ink:var(--bar-quiet)}',
  // The place of the bar is always kept, so nothing moves when it comes.
  '[data-scrolls=down]{overflow:hidden auto;scrollbar-gutter:stable}',
  '[data-scrolls=sideways]{overflow:auto hidden}',

  `${WHO_SEES_THEM}{${HAS_OWN_BAR}{${barRules}}${HAS_ONLY_STANDARD}{${standardRules}}}`,

  // The ends of a list fade while there is more behind them. The second mask
  // keeps the bar itself whole.
  '@property --fade-top{syntax:"<length>";inherits:false;initial-value:0px}',
  '@property --fade-bottom{syntax:"<length>";inherits:false;initial-value:32px}',
  '[data-soft-ends]{--bar-side:right;mask:linear-gradient(transparent,#000 var(--fade-top),#000 calc(100% - var(--fade-bottom)),transparent),linear-gradient(#000,#000) var(--bar-side)/12px 100% no-repeat}',
  '[dir=rtl] [data-soft-ends]{--bar-side:left}',
  '@supports (animation-timeline:scroll()){[data-soft-ends]{animation:fadeTop linear both,fadeBottom linear both;animation-timeline:scroll(self),scroll(self);animation-range:0 40px,calc(100% - 40px) 100%}}',
  '@keyframes fadeTop{from{--fade-top:0px}to{--fade-top:32px}}',
  '@keyframes fadeBottom{from{--fade-bottom:32px}to{--fade-bottom:0px}}',
].join('')
