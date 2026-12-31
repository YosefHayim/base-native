import { drawInvite, drawPreferences, INVITE } from './cast.ts'
import { createLettering } from './lettering.ts'
import {
  BRANDS,
  type LayoutName,
  type MovementStop,
  writeMovement,
  writePicture,
} from './look.ts'
import { drawStage, writeMaterials } from './stage.ts'
import { createText, type DrawingText, drawCalendar, place } from './ui.ts'

const LOOP_SECONDS = 15

const LAYOUTS = {
  wide: {
    width: 1200,
    height: 540,
    floor: 450,
    invite: { x: 400, y: 36, scale: 1 },
    preferences: { x: 44, y: 74, scale: 1 },
    calendar: { x: 836, y: 81, scale: 1 },
    balls: { x: 456, y: 494, gap: 72 },
  },
  phone: {
    width: 600,
    height: 1160,
    floor: 1050,
    invite: { x: 40, y: 34, scale: 1.3 },
    preferences: { x: 24, y: 596, scale: 1.04 },
    calendar: { x: 372, y: 610, scale: 1 },
    balls: { x: 108, y: 1100, gap: 96 },
  },
}

// The name and the role stand written in the form.
function writeFilledIn(text: DrawingText) {
  const { field, select, name } = INVITE

  return (
    text.write(name, { x: 38, y: field.y + 27 }) +
    text.write('Designer', { x: 38, y: select.y + 27 })
  )
}

export function drawOneDesign({ layoutName }: { layoutName: LayoutName }) {
  const layout = LAYOUTS[layoutName]
  const { width, height, floor, invite, preferences, calendar, balls } = layout
  const lettering = createLettering()
  const text = createText(lettering)
  const colors = Object.values(BRANDS)
  const swatches = colors.map(function drawSwatch(color, position) {
    return `<circle cx="${balls.x + position * balls.gap}" cy="${balls.y}" r="17" fill="${color}"/>`
  })
  const colorStops: MovementStop[] = []
  const ringStops: MovementStop[] = []

  for (const [position, color] of colors.entries()) {
    const start = position * 20
    const spot = `transform:translateX(${position * balls.gap}px)`

    colorStops.push([start + 2, `fill:${color}`], [start + 18, `fill:${color}`])
    ringStops.push([start + 2, spot], [start + 18, spot])
  }

  colorStops.push([100, `fill:${BRANDS.blue}`])
  ringStops.push([100, 'transform:translateX(0)'])

  const otherColors = Object.keys(BRANDS).slice(1)
  const lampMovements = otherColors.map(
    function writeLampMovement(name, index) {
      const start = (index + 1) * 20
      const stops: MovementStop[] = [
        [0, 'opacity:0'],
        [start, 'opacity:0'],
        [start + 2, 'opacity:1'],
        [start + 18, 'opacity:1'],
        [Math.min(start + 22, 99), 'opacity:0'],
        [100, 'opacity:0'],
      ]

      return writeMovement(`lamp-${name}`, { seconds: LOOP_SECONDS, stops })
    },
  )
  const otherLights = otherColors.map(function describeLight(name) {
    return { light: `${name}Light`, className: `lamp-${name}` }
  })
  const movements = [
    ...lampMovements,
    writeMovement('brand', { seconds: LOOP_SECONDS, stops: colorStops }),
    writeMovement('ring', { seconds: LOOP_SECONDS, stops: ringStops }),
  ]
  const invitation = drawInvite(text, { brand: 'brand' }) + writeFilledIn(text)
  const drawing = [
    drawStage({ width, height, floor, otherLights }),
    place(preferences, drawPreferences(text, { brand: 'brand' })),
    place(calendar, drawCalendar(text, { brand: 'brand' })),
    place(invite, invitation),
    ...swatches,
    `<circle class="ring" cx="${balls.x}" cy="${balls.y}" r="24" fill="none" stroke="#fff" stroke-width="2.5"/>`,
  ].join('')

  return writePicture({
    width,
    height,
    title:
      'A form, the preferences and a calendar take each new brand color together',
    styles: `.brand{fill:${BRANDS.blue}}`,
    movements: movements.join(''),
    shapes: writeMaterials() + lettering.writeShapes(),
    drawing: `<g clip-path="url(#stage)">${drawing}</g>`,
  })
}
