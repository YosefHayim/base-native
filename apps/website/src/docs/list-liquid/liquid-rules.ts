import { drawerRules } from '@/docs/shell/drawer-rules'

const MOVE = 'cubic-bezier(.22,.8,.24,1)'

const PART_HEIGHT = 12

const title = '#docs-list-groups [aria-expanded]'
const arrow = '[data-testid=group-arrow]'

// The highlight, and how the rows answer when it reaches them.
export const liquidRules = [
  ...drawerRules,
  '#docs-list-groups{overflow-anchor:none}',
  // Without a place of its own it begins where the rows do, on either side.
  `#docs-list-mark{position:absolute;top:0;width:calc(100% - 10px);height:0;pointer-events:none;opacity:0;transition:opacity .2s;--mark-height:0}`,
  '#docs-list-mark[data-shown=true]{opacity:1}',
  '[data-testid^=mark-]{position:absolute;inset:0}',
  `[data-testid^=mark-]>*{position:absolute;top:0;left:0;right:0;height:${PART_HEIGHT}px;background:var(--mark-color);transform-origin:top}`,
  '[data-testid^=mark-]>:first-child{border-radius:9px 9px 0 0}',
  `[data-testid^=mark-]>:nth-child(2){top:${PART_HEIGHT - 2}px;height:10px;transform:scaleY(calc((var(--mark-height) - ${PART_HEIGHT * 2 - 4})/10))}`,
  `[data-testid^=mark-]>:last-child{border-radius:0 0 9px 9px;transform:translateY(calc(var(--mark-height)*1px - ${PART_HEIGHT}px))}`,
  '[data-testid=mark-hovered]{--mark-color:var(--docs-fill)}',
  // On its way to the open page it already takes the color of that page.
  '[data-testid=mark-current]{--mark-color:var(--docs-accentSoft);opacity:0;transition:opacity .22s}',
  '[data-current=true]>[data-testid=mark-current]{opacity:1}',
  '@media (forced-colors:active){#docs-list-mark{display:none}}',

  '#docs-list [role=group]{height:0;overflow:hidden;visibility:hidden}',
  '#docs-list [aria-expanded=true]+[role=group]{height:auto;overflow:visible;visibility:inherit}',
  '#docs-list [data-moving=true]>[role=group]{overflow:visible;visibility:visible}',
  '#docs-list [data-moving=true]>[role=group] a{pointer-events:none;transition:none}',
  '#docs-list a:not([aria-current]) [dir=auto]{transition:color .18s}',
  '#docs-list a:not([aria-current]):is(:hover,:focus-visible) [dir=auto]{color:var(--tm-foreground)}',
  `${title}>${arrow}{transition:transform .28s ${MOVE}}`,
  `#docs-list-groups [aria-expanded=true]>${arrow}{transform:rotate(90deg)}`,
  `[dir=rtl] #docs-list-groups [aria-expanded=false]>${arrow}{transform:scaleX(-1)}`,
  '@media (hover:hover) and (prefers-reduced-motion:no-preference){',
  `#docs-list-groups [aria-expanded=false]:hover>${arrow}{transform:translateX(2.500px)}`,
  `#docs-list-groups [aria-expanded=true]:hover>${arrow}{transform:rotate(90deg) translateX(1.500px)}`,
  `[dir=rtl] #docs-list-groups [aria-expanded=false]:hover>${arrow}{transform:translateX(-2.500px) scaleX(-1)}}`,
]
