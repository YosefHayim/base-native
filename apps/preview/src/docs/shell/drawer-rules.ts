import { narrowestWindowWithList } from '@/docs/window/window-widths'

const MOVE = 'cubic-bezier(.22,.8,.24,1)'

// Where the menu button stands, seen from the corner of the list.
const BUTTON = '20px -40px'

const ROW_COUNT = 14
const ROW_DELAY = 13

const shut = `clip-path:circle(40px at ${BUTTON});transform:scale(.94)`

// Each row starts a moment after the one above it.
function listRowDelays() {
  const delays: string[] = []

  for (const place of Array(ROW_COUNT).keys()) {
    delays.push(
      `#docs-list[data-drawer=open] #docs-list-groups>:nth-child(${place + 2}){animation-delay:${place * ROW_DELAY}ms}`,
    )
  }

  return delays
}

// The drawer grows out of the menu button and goes back into it.
export const drawerRules = [
  `#docs-list{transform-origin:${BUTTON}}`,
  '@media (prefers-reduced-motion:no-preference){',
  `#docs-list[data-drawer]{transition:clip-path .3s ${MOVE},transform .3s ${MOVE},opacity .3s ${MOVE},visibility .3s}`,
  '#docs-list[data-drawer=open]{clip-path:circle(160% at 20px -40px)}',
  `#docs-list[data-floating=true][data-drawer=shut]{${shut}}`,
  `@media (width < ${narrowestWindowWithList}px){#docs-list[data-drawer=shut]{${shut}}}`,
  `#docs-list[data-drawer=open] #docs-list-groups>[data-testid=list-section]{animation:drawerRow .2s ${MOVE} backwards}`,
  ...listRowDelays(),
  '@keyframes drawerRow{from{opacity:0;translate:-10px 0}}',
  '}',
]
