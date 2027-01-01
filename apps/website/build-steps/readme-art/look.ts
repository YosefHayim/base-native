// The stage of touchmade.dev is dark in both themes of GitHub, so every
// picture has one look.
export const INK = '#fafafa'
export const SOFT = '#a3a3b2'

export const BRANDS = {
  blue: '#2a4ee0',
  violet: '#7c2ee8',
  green: '#12a374',
  orange: '#e05a28',
  pink: '#e02880',
}

// The mark of Touchmade on a square of 100: the shape, and the dot it holds.
export const MARK_SHAPE =
  'M28 14H36.1C28.7 28.3 31.4 45.8 42.8 57.2C54.2 68.6 71.7 71.3 86 63.9V72C86 79.7 79.7 86 72 86H28C20.3 86 14 79.7 14 72V28C14 20.3 20.3 14 28 14Z'
export const MARK_DOT = { x: 69, y: 31, radius: 23 }

// Every picture is drawn once for a wide reader and once for a phone.
export type LayoutName = 'wide' | 'phone'

export type MovementStop = [percentOfTheLoop: number, declarations: string]

interface Picture {
  width: number
  height: number
  title: string
  styles: string
  movements: string
  shapes: string
  drawing: string
}

export function writeMovement(
  name: string,
  { seconds, stops }: { seconds: number; stops: MovementStop[] },
) {
  const frames = stops.map(function writeFrame([percent, declarations]) {
    return `${percent}%{${declarations}}`
  })

  return `@keyframes ${name}{${frames.join('')}}.${name}{animation:${name} ${seconds}s cubic-bezier(.45,0,.25,1) infinite}`
}

export function writePicture({
  width,
  height,
  title,
  styles,
  movements,
  shapes,
  drawing,
}: Picture) {
  let movingStyles = ''

  if (movements != '') {
    // Whoever asks for less movement gets the drawing at rest, which is complete.
    movingStyles = `@media (prefers-reduced-motion:no-preference){${movements}}`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}"><title>${title}</title><style>${styles}${movingStyles}</style><defs>${shapes}</defs>${drawing}</svg>\n`
}
