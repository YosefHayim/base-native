interface MenuLinesProps {
  isCross: boolean
}

// Three lines that turn into a cross and back. They stay the same three lines,
// so the change can be followed.
export function MenuLines({ isCross }: MenuLinesProps) {
  return (
    <span aria-hidden="true" data-cross={isCross} id="docs-menu-lines">
      <style>{rules}</style>
      <i />
      <i />
      <i />
    </span>
  )
}

// Goes past its place and settles back.
const SPRING = 'cubic-bezier(.34,1.7,.5,1)'

const rules = [
  '#docs-menu-lines{position:relative;display:block;width:18px;height:14px;color:var(--tm-foreground)}',
  `#docs-menu-lines i{position:absolute;left:0;top:6px;width:18px;height:2px;border-radius:2px;background:currentColor;transition:translate .42s ${SPRING},rotate .42s ${SPRING},scale .3s ${SPRING},opacity .15s}`,
  '#docs-menu-lines i:nth-of-type(1){translate:0 -6px}',
  '#docs-menu-lines i:nth-of-type(2){transform-origin:left}',
  '#docs-menu-lines i:nth-of-type(3){translate:0 6px}',

  // The hint of a hover: the outer lines part, and the middle one draws in.
  '[role=button]:hover>#docs-menu-lines[data-cross=false] i:nth-of-type(1){translate:0 -7px}',
  '[role=button]:hover>#docs-menu-lines[data-cross=false] i:nth-of-type(2){scale:.65 1}',
  '[role=button]:hover>#docs-menu-lines[data-cross=false] i:nth-of-type(3){translate:0 7px}',

  '#docs-menu-lines[data-cross=true] i:nth-of-type(1){translate:0 0;rotate:45deg}',
  '#docs-menu-lines[data-cross=true] i:nth-of-type(2){opacity:0;scale:0 1}',
  '#docs-menu-lines[data-cross=true] i:nth-of-type(3){translate:0 0;rotate:-45deg}',

  '@media (prefers-reduced-motion:reduce){#docs-menu-lines i{transition:none}}',
].join('')
