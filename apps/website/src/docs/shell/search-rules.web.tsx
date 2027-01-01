// Depth behind the panel, and results that arrive one after the other. Only the
// first ones wait their turn, so typing is never held back.
export function SearchRules() {
  return <style>{rules}</style>
}

const rowDelays = [1, 2, 3, 4, 5, 6, 7, 8].map(function writeDelay(position) {
  return `#docs-found>div>:nth-child(${position}){animation-delay:${60 + position * 35}ms}`
})

const rules = [
  '@keyframes docs-search-depth{from{opacity:0;backdrop-filter:blur(0)}to{opacity:1;backdrop-filter:blur(8px)}}',
  '#docs-search-scrim{animation:docs-search-depth .3s ease both;backdrop-filter:blur(8px)}',
  '#docs-search-panel{box-shadow:0 40px 90px -20px #000a,0 0 0 1px #ffffff14}',
  // The open panel is the sign of where the keys go, so the field has no box.
  '#docs-search-panel input{outline:none}',
  '@keyframes docs-search-row{from{opacity:0;translate:0 10px}to{opacity:1;translate:0 0}}',
  '#docs-found>div>*{animation:docs-search-row .32s cubic-bezier(.2,1,.3,1) both}',
  ...rowDelays,
  '@media (prefers-reduced-motion:reduce){#docs-search-scrim,#docs-found>div>*{animation:none}}',
].join('')
