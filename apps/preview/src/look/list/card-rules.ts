const CALM = 'cubic-bezier(.22,.8,.24,1)'

export const cardRules = [
  '#preview-card{position:fixed;top:0;inset-inline-start:276px;z-index:30;pointer-events:none;opacity:0;visibility:hidden;transform:translateX(-6px) scale(.985);transform-origin:0 50%;transition:opacity .16s,transform .16s,visibility 0s .16s}',
  `#preview-card[data-open=true]{opacity:1;visibility:visible;transform:none;transition:opacity .16s,transform .3s ${CALM}}`,
  '#preview-paper{position:absolute;top:0;inset-inline-start:0;box-sizing:content-box;overflow:hidden;border:1px solid var(--docs-hairline);border-radius:22px;background:var(--tm-background);box-shadow:0 1px 2px rgba(20,20,30,.05),0 28px 60px -22px rgba(20,20,30,.3)}',

  // Only a card that is already there glides. A new one opens in its place.
  `[data-glides=true] #preview-paper{transition:transform .38s ${CALM},width .38s ${CALM},height .38s ${CALM}}`,
  `[data-glides=true] #preview-pointer{transition:transform .38s ${CALM}}`,
  '#preview-pointer{position:absolute;top:0;inset-inline-start:-10px;fill:var(--tm-background);stroke:var(--docs-hairline)}',
  '[dir=rtl] #preview-pointer path{transform-origin:6px 0;transform:scaleX(-1)}',

  // The sign of a component that is still loading.
  '#preview-wait{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--docs-faint);--sign-ground:var(--tm-background)}',

  // Two pages lie on each other. The new one fades in over the whole old one.
  '.preview-layer{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:var(--tm-background)}',
  '[data-place=waiting]{opacity:0}',
  '[data-place=behind]{z-index:1}',
  '[data-place=front],[data-place=fading-in]{z-index:2}',
  '[data-place=fading-in]{animation:layerEnter .18s ease-out}',
  '@keyframes layerEnter{from{opacity:0}}',

  '.preview-glass{position:relative;flex:none;overflow:hidden}',
  '.preview-room{display:block;border:0;transform-origin:0 0}',

  // The phone: black glass, a dark edge and a thin line of light metal.
  '.preview-layer[data-in-phone=true]{background:radial-gradient(90% 60% at 50% 18%,var(--docs-surface),var(--docs-fill)),var(--tm-background)}',
  '[data-in-phone=true]>.preview-glass{background:var(--tm-background);box-shadow:0 0 0 6px #050506,0 0 0 7px #3b3a38,0 0 0 8.5px #c9c5bd,0 18px 26px -8px rgba(10,12,20,.4)}',
  '.preview-phone{position:absolute;color:var(--tm-foreground);font-family:system-ui,sans-serif}',
  '.preview-camera{fill:#000}',

  // With less motion the card only fades, and it changes places at once.
  '@media (prefers-reduced-motion:reduce){#preview-card,#preview-card[data-open=true]{transform:none;transition:opacity .16s!important}[data-place=fading-in]{animation:layerEnter .18s!important}}',
].join('')
