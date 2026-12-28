import { cardRules } from './card-rules'
import { createCursorRules } from './cursors'
import { scrollRules } from './scroll-rules'

// What React Native styles can't say: keyframes, gradients and rules for what
// happens inside a line while the mouse is on it.
const CALM = 'cubic-bezier(.22,.8,.24,1)'
const SPRING = 'cubic-bezier(.3,1.300,.5,1)'

const links = '#sign-list a'
// A held press waits. Letting go plays the movement once more.
const playing = `${links}:is(:hover,:focus-visible):not(:active)`

export const signRules = [
  `${links}{--sign-ground:var(--docs-surface);transition:background-color .16s}`,
  `${links}:is(:hover,:focus-visible){--sign-ground:var(--docs-fill);background-color:var(--docs-fill)}`,
  `${links}[aria-current]{--sign-ground:var(--docs-accentSoft);background-color:var(--docs-accentSoft)}`,
  `${links} svg{color:var(--tm-mutedForeground);transition:color .16s}`,
  `${links}:is(:hover,:focus-visible) svg{color:var(--tm-foreground)}`,
  `${links}[aria-current] svg{color:var(--docs-accent)}`,
  '[data-in-front=true] :is(rect,circle,path){fill:var(--sign-ground);transition:fill .16s}',

  `${playing} [data-movement=go-and-return]{animation:signGo .44s}`,
  `${playing} [data-movement=arrive]{animation:signArrive .38s ${CALM}}`,
  `${playing} [data-movement=grow]{animation:signGrow .4s ${SPRING}}`,
  `${playing} [data-movement=draw]>*{stroke-dasharray:1;animation:signDraw .39s ease-in-out backwards}`,
  `${playing} [data-movement=wave]>*{transform-origin:12px 12px;animation:signWave .39s ease-in-out}`,
  `${playing} [data-movement=shimmer]>*{animation:signShimmer .34s ease-in-out}`,
  `${playing} [data-movement]>:nth-child(2){animation-delay:.030s}`,
  `${playing} [data-movement]>:nth-child(3){animation-delay:.060s}`,
  `${playing} [data-movement]>:nth-child(4){animation-delay:.085s}`,
  `${playing} [data-movement]>:nth-child(5){animation-delay:.110s}`,

  '@keyframes signGo{0%{animation-timing-function:cubic-bezier(.3,0,.2,1)}48%{transform:translate(var(--sign-x,0),var(--sign-y,0)) rotate(var(--sign-turn,0));animation-timing-function:cubic-bezier(.4,0,.2,1)}}',
  '@keyframes signArrive{from{opacity:0;transform:translate(var(--sign-x,0),var(--sign-y,0))}}',
  '@keyframes signGrow{from{opacity:.2;transform:scale(var(--sign-scale))}}',
  // A line without length would still show its round end as a dot.
  '@keyframes signDraw{0%{opacity:0;stroke-dashoffset:1}4%{opacity:1}100%{stroke-dashoffset:0}}',
  '@keyframes signWave{35%{transform:scaleY(.4)}70%{transform:scaleY(1.250)}}',
  '@keyframes signShimmer{45%{opacity:.2}}',
  '@media (forced-colors:active){#sign-list a svg{color:LinkText;--sign-ground:Canvas}}',
]

const stageRules = [
  '#list-stage{background:radial-gradient(62% 74% at 58% 34%,var(--look-light) 0%,transparent 72%),linear-gradient(100deg,var(--look-edge) 0%,transparent 34%,transparent 78%,var(--look-edge) 100%),var(--look-wall)}',
  ':root{--look-wall:#e4e5e9;--look-edge:#d2d4da;--look-light:rgba(255,255,255,.92)}',
  ':root[data-theme=dark]{--look-wall:#1a1b20;--look-edge:#0f1013;--look-light:rgba(136,142,162,.42)}',
  '[data-cursor]{touch-action:none;user-select:none}',
]

export const listRules = [
  ...stageRules,
  ...signRules,
  cardRules,
  createCursorRules(),
  scrollRules,
].join('')
