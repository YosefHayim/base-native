import { BRANDS } from './look.ts'

type GradientStop = [offset: number, color: string, opacity: number]

interface Gradient {
  id: string
  kind?: 'linearGradient' | 'radialGradient'
  shape: string
  stops: GradientStop[]
}

interface Room {
  width: number
  height: number
  floor: number
}

function writeGradient({
  id,
  kind = 'linearGradient',
  shape,
  stops,
}: Gradient) {
  const written = stops.map(function writeStop([offset, color, opacity]) {
    return `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`
  })

  return `<${kind} id="${id}" ${shape}>${written.join('')}</${kind}>`
}

const DOWN = 'x1="0" y1="0" x2="0" y2="1"'

function writeRound({
  id,
  color,
  opacity,
}: {
  id: string
  color: string
  opacity: number
}) {
  return writeGradient({
    id,
    kind: 'radialGradient',
    shape: '',
    stops: [
      [0, color, opacity],
      [0.55, color, opacity * 0.4],
      [1, color, 0],
    ],
  })
}

// The materials every object is made of.
export function writeMaterials() {
  return [
    writeGradient({
      id: 'beam',
      shape: DOWN,
      stops: [
        [0, '#fff', 0.1],
        [1, '#fff', 0],
      ],
    }),
    writeGradient({
      id: 'ball',
      kind: 'radialGradient',
      shape: 'cx=".36" cy=".3" r=".75"',
      stops: [
        [0, '#fff', 1],
        [0.45, '#e9e9f2', 1],
        [1, '#6d6d82', 1],
      ],
    }),
    ...Object.entries(BRANDS).map(function writeLight([name, color]) {
      return writeRound({ id: `${name}Light`, color, opacity: 0.85 })
    }),
  ].join('')
}

function drawLights({ width, height, floor, light }: Room & { light: string }) {
  return (
    `<ellipse cx="${width * 0.66}" cy="0" rx="${width * 0.52}" ry="${height * 0.72}" fill="url(#${light})"/>` +
    `<ellipse cx="${width * 0.66}" cy="${floor + 40}" rx="${width * 0.42}" ry="${(height - floor) * 0.9}" fill="url(#${light})" opacity=".75"/>`
  )
}

// One lamp from above and its pool on the floor. Every other brand color lies
// over the first as a light of its own, ready to fade in.
export function drawStage({
  width,
  height,
  floor,
  otherLights,
}: Room & { otherLights: { light: string; className: string }[] }) {
  const lamp = width * 0.66
  const beam = `<path d="M${lamp - 50} 0H${lamp + 50}L${lamp + width * 0.34} ${floor + 70}H${lamp - width * 0.34}Z" fill="url(#beam)"/>`
  const faded = otherLights.map(function drawFadedLight({ light, className }) {
    const lights = drawLights({ width, height, floor, light })

    return `<g class="${className}" opacity="0">${lights}</g>`
  })

  return (
    `<clipPath id="stage"><rect width="${width}" height="${height}" rx="30"/></clipPath>` +
    `<rect width="${width}" height="${height}" fill="#07080c"/>` +
    drawLights({ width, height, floor, light: 'blueLight' }) +
    faded.join('') +
    beam +
    `<path d="M0 ${floor}H${width}" stroke="#fff" stroke-opacity=".07"/>`
  )
}
