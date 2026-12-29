import { narrowestWindowWithTopLinks } from '@/docs/window/window-widths'

const MOVE = 'cubic-bezier(0.22,0.8,0.24,1)'

const PANEL_TOP = 64

export const headerMenuRules = [
  '#header-menu{display:flex;gap:2px}',
  '.menu-item{display:flex;height:44px;border-radius:12px;transition:background-color .2s}',
  '@media (hover:hover){.menu-item:hover{background:var(--docs-fill)}}',
  '.menu-item[data-open=true]{background:var(--docs-fill)}',
  // As large as a finger, with a small sign in the middle of what is seen. It
  // lies above the words beside it, or they would take half of its presses.
  '.menu-button{all:unset;position:relative;z-index:1;box-sizing:border-box;display:flex;align-items:center;width:44px;height:44px;margin-inline:-16px -10px;padding-inline-start:10px;cursor:pointer}',
  '.menu-button:focus-visible{outline:2px solid var(--docs-accent);outline-offset:-4px;border-radius:12px}',
  `.menu-button svg{transition:transform .28s ${MOVE}}`,
  '.menu-button[aria-expanded=true] svg{transform:rotate(180deg)}',
  // One plate for all panels. It appears in its place, and glides from there.
  `#menu-plate,.menu-panel{position:absolute;top:${PANEL_TOP}px;left:0;box-sizing:border-box;visibility:hidden;opacity:0}`,
  `#menu-plate{border:1px solid var(--docs-hairline);border-radius:20px;background:var(--docs-surface);box-shadow:var(--docs-floatShadow);transition:opacity .16s,visibility .16s}`,
  '#menu-plate[data-open=true]{visibility:visible;opacity:1}',
  '#menu-plate[data-open=true][data-gliding=false]{animation:menuPlate .24s ease-out}',
  `#menu-plate[data-gliding=true]{transition:transform .36s ${MOVE},width .36s ${MOVE},height .36s ${MOVE},opacity .16s,visibility .16s}`,
  '@keyframes menuPlate{from{opacity:0;margin-top:-6px}}',
  '.menu-panel{transition:opacity .12s,visibility .12s}',
  `.menu-panel[data-open=true]{visibility:visible;opacity:1;transition:none;animation:menuPanel .3s ${MOVE}}`,
  '@keyframes menuPanel{from{opacity:0;transform:translateY(6px)}}',
  // Without this the mouse would leave the menu between a word and its panel.
  '.menu-panel[data-open=true]::before{content:"";position:absolute;inset:-14px 0 auto;height:14px}',
  `[data-testid=menu-live-stage]>*{animation:menuLive .32s ${MOVE}}`,
  '@keyframes menuLive{from{opacity:0;transform:translateY(10px) scale(.98)}}',
  '[data-testid=menu-arrow]{transition:transform .2s}',
  '@media (hover:hover){a:hover>[data-testid=menu-arrow]{transform:translateX(3px)}}',
  '[dir=rtl] [data-testid=menu-arrow]{transform:scaleX(-1)}',
  // The groups of the menus stand in the list behind the menu button, where the
  // words don't fit. There they get the same signs, and room for a finger.
  `@media (width >= ${narrowestWindowWithTopLinks}px){#docs-list [data-testid=group-sign]{display:none}}`,
  `@media (width < ${narrowestWindowWithTopLinks}px){#docs-list [aria-expanded]{height:44px;gap:10px}}`,
  // The signs and names of the entries stand below those of their group.
  `@media (width < ${narrowestWindowWithTopLinks}px){#docs-list [role=group] a{gap:11px!important;padding-inline-start:38px!important}}`,
]
