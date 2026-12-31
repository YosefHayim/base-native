import {
  listMargin,
  narrowestWindowWithList,
} from '@/docs/window/window-widths'

import { CLOSE_LIST_ID, OPEN_LIST_ID } from './list-choice'

const MOVE = 'cubic-bezier(.22,.8,.24,1)'

export const LIST_BUTTON_SIDE = 40

// Where the words of a page start while the list is closed: after its button.
const START_WITHOUT_LIST = listMargin * 2 + LIST_BUTTON_SIDE

const CLOSED = ':root[data-list=closed]'
const OPEN = ':root:not([data-list=closed])'
// The list beside the page, and not the drawer over a page without one.
const COLUMN = '#docs-list:not([data-floating=true])'
const AWAY = `calc(100% + ${listMargin}px)`

// Everything that starts its words beside the list. A wide page has no button to
// bring a list back, so its footer stays as it is.
const PARTS_BESIDE_LIST =
  ':is(#docs-page,#page-wait,#section-bar,#stage-inner,#component-content,#docs-footer)'
const BESIDE_CLOSED_LIST = `${CLOSED}:has(#${OPEN_LIST_ID}) ${PARTS_BESIDE_LIST}`

// A wide page can close its list. All of it is style, so a built page that was
// left closed is drawn closed from its first drawing on.
export const listChoiceRules = [
  `@media (width >= ${narrowestWindowWithList}px){`,
  `${COLUMN} #${CLOSE_LIST_ID}{display:flex}`,
  `${CLOSED} #${OPEN_LIST_ID}{display:flex}`,
  // No wait for visibility on the way back, so the list takes the keyboard.
  `${OPEN} ${COLUMN}{transition:opacity .24s ${MOVE},transform .3s ${MOVE}}`,
  `${CLOSED} ${COLUMN}{transform:translateX(calc(-1 * ${AWAY}));opacity:0;visibility:hidden}`,
  `${CLOSED}[dir=rtl] ${COLUMN}{transform:translateX(${AWAY})}`,
  `${PARTS_BESIDE_LIST}{transition:padding-inline-start .3s ${MOVE}}`,
  `${BESIDE_CLOSED_LIST}{padding-inline-start:${START_WITHOUT_LIST}px}`,
  `${CLOSED} #stage-heading-beside{inset-inline-start:${START_WITHOUT_LIST}px}`,
  '}',
]
