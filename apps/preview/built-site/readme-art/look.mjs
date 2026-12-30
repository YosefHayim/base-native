export const THEMES = {
  light: {
    stage: '#f4f4f5',
    edge: '#e4e4e7',
    card: '#ffffff',
    track: '#e9e9ec',
    ink: '#0b0b0d',
    soft: '#5f5f68',
    glow: '0.16',
  },
  dark: {
    stage: '#090b0f',
    edge: '#24262e',
    card: '#17181e',
    track: '#262830',
    ink: '#fafafa',
    soft: '#a1a1aa',
    glow: '0.42',
  },
}

// The brand colors of the dial on touchmade.dev.
export const BRANDS = {
  blue: '#2a4ee0',
  violet: '#6d28e0',
  green: '#0f8a5f',
  orange: '#c94a1c',
  pink: '#d01c70',
}

// The mark of Touchmade on a square of 100: the shape, and the dot it holds.
export const MARK_SHAPE =
  'M28 14H36.1C28.7 28.3 31.4 45.8 42.8 57.2C54.2 68.6 71.7 71.3 86 63.9V72C86 79.7 79.7 86 72 86H28C20.3 86 14 79.7 14 72V28C14 20.3 20.3 14 28 14Z'
export const MARK_DOT = { x: 69, y: 31, radius: 23 }

// stops: [[percentOfTheLoop, 'css declarations'], …]
export function writeMovement(name, { seconds, stops }) {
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
}) {
  // Whoever asks for less movement gets the drawing at rest, which is complete.
  const movingStyles = `@media (prefers-reduced-motion:no-preference){${movements}}`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}"><title>${title}</title><style>${styles}${movingStyles}</style><defs>${shapes}</defs>${drawing}</svg>\n`
}
