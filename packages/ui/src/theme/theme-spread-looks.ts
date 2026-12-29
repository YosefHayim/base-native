import type { SpreadPicture } from './theme-spreads'

export type PageLook = Record<string, string | number>

// The browser fades and mixes both pages by itself, so every look also says that
// they stay solid.
export function describeNewPage(picture: SpreadPicture): PageLook {
  switch (picture.kind) {
    case 'outline':
      return { ...SOLID, clipPath: `path("${picture.path}")` }

    case 'glow': {
      const { x, y, clearRadius, edgeRadius } = picture
      const light = `radial-gradient(circle at ${x}px ${y}px, #000 ${clearRadius}px, transparent ${edgeRadius}px)`

      return { ...SOLID, maskImage: light }
    }

    case 'veil':
      return {
        ...SOLID,
        ...describeBlur(picture.blur),
        opacity: picture.opacity,
      }
  }
}

export function describeOldPage(picture: SpreadPicture): PageLook {
  if (picture.kind == 'veil') {
    return { ...SOLID, ...describeBlur(picture.blur) }
  }

  return SOLID
}

// A blurred picture has see-through edges, so it grows until they are outside.
function describeBlur(blur: number): PageLook {
  return { filter: `blur(${blur}px)`, scale: 1 + blur * GROWTH_OF_BLUR }
}

const SOLID: PageLook = { opacity: 1, mixBlendMode: 'normal' }

const GROWTH_OF_BLUR = 0.005
