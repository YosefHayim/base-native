import { newsMessages } from './news'

export const NEWS_HEIGHT = 40

// The page is built with every message in it. The attribute on the root, set
// before the first drawing, says which one is seen. See writeEarlyNewsScript.
const messageRules = newsMessages.map(function writeRule({ id }) {
  return `[data-news="${id}"] #news-${id}{display:flex}`
})

const isShown = ':root[data-news]:not([data-news=none])'

export const newsRules = [
  ':root{--news-height:0px}',
  `${isShown}{--news-height:${NEWS_HEIGHT}px}`,
  // As wide as the button at the end, so the words stand in the middle.
  '#news-bar{display:none;padding-inline-start:44px}',
  `${isShown} #news-bar{display:flex}`,
  '#news-messages>*{display:none}',
  ...messageRules,
  // Only a message that takes the place of another one moves.
  '[data-news-turned] #news-messages>*{animation:newsEnter .45s cubic-bezier(0.22,0.8,0.24,1)}',
  '@keyframes newsEnter{from{opacity:0;transform:translateY(10px)}}',
  '[data-testid=news-arrow]{transition:transform .2s}',
  '@media (hover:hover){#news-messages>a:hover [data-testid=news-arrow]{transform:translateX(3px)}[dir=rtl] #news-messages>a:hover [data-testid=news-arrow]{transform:scaleX(-1) translateX(3px)}}',
  '[dir=rtl] [data-testid=news-arrow]{transform:scaleX(-1)}',
  '#news-bar :focus-visible{outline-color:var(--docs-newsAccent)}',
  '@media (width < 640px){[data-testid=news-link-words]{display:none}}',
]
