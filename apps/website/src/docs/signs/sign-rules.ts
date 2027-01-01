// How the signs of the list and of the search move and what color they have.
const CALM = 'cubic-bezier(.22,.8,.24,1)'
const SPRING = 'cubic-bezier(.3,1.300,.5,1)'

const rows = ':is(#docs-list a,#docs-found [role=link])'
// A held press waits. Letting go plays the movement once more.
const playing = `${rows}:is(:hover,:focus-visible):not(:active)`

export const signRules = [
  // The ground covers what lies behind a sign, so it has the color of its row.
  `${rows}{--sign-ground:var(--docs-surface)}`,
  `${rows}:is(:hover,:focus-visible){--sign-ground:var(--docs-fill)}`,
  '#docs-found [role=link]{--sign-ground:var(--tm-background)}',
  '#docs-found [role=link]:is(:hover,[aria-current=true]){--sign-ground:var(--tm-secondary)}',
  '#docs-list a[aria-current]{--sign-ground:var(--docs-accentSoft)}',
  `${rows} svg{color:var(--tm-mutedForeground);transition:color .16s}`,
  `${rows}:is(:hover,:focus-visible) svg{color:var(--tm-foreground)}`,
  '#docs-found [role=link][aria-current=true] svg{color:var(--tm-foreground)}',
  '#docs-list a[aria-current] svg{color:var(--docs-accent)}',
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

  `@media (prefers-reduced-motion:reduce){${playing} [data-movement],${playing} [data-movement]>*{animation:none!important}}`,
  `@media (forced-colors:active){${rows} svg{color:LinkText;--sign-ground:Canvas}}`,
]
