import { createElement } from 'react'

import type { ShrunkPartProps } from './shrunk-part'

// The browser's own zoom also makes the room smaller, so a short component gets
// a low card and a tall one a high card, without measuring.
export function ShrunkPart({ width, scale, children }: ShrunkPartProps) {
  return createElement(
    'div',
    { inert: true, 'aria-hidden': true, style: { width, zoom: scale } },
    children,
  )
}
