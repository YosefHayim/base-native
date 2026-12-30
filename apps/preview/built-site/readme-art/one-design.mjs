import { createLettering } from './lettering.mjs'
import { BRANDS, THEMES, writeMovement, writePicture } from './look.mjs'
import { drawButton, drawCard, drawSwitch } from './parts.mjs'

const LOOP_SECONDS = 15

const LAYOUTS = {
  wide: {
    width: 1200,
    height: 300,
    swatches: { x: 456, y: 248 },
    cards: [
      { x: 32, y: 32 },
      { x: 420, y: 32 },
      { x: 808, y: 32 },
    ],
  },
  phone: {
    width: 600,
    height: 660,
    swatches: { x: 156, y: 606 },
    cards: [
      { x: 120, y: 24 },
      { x: 120, y: 214 },
      { x: 120, y: 404 },
    ],
  },
}

const CARD = { width: 360, height: 176 }

function writeChoices({ lettering, card, theme }) {
  const rows = ['Email me', 'Keep me signed in'].map(
    function writeRow(label, position) {
      const top = card.y + 34 + position * 64
      const words = lettering.write(label, {
        x: card.x + 26,
        y: top + 21,
        size: 19,
        fill: `fill="${theme.ink}"`,
      })
      const toggle = drawSwitch({
        x: card.x + CARD.width - 74,
        y: top,
        theme,
        isOn: true,
      })

      return words + toggle
    },
  )

  return drawCard({ ...card, ...CARD, theme }) + rows.join('')
}

function writeProgress({ lettering, card, theme }) {
  const title = lettering.write('Daily goal', {
    x: card.x + 26,
    y: card.y + 48,
    size: 19,
    fill: `fill="${theme.soft}"`,
  })
  const amount = lettering.write('7,420 steps', {
    x: card.x + 26,
    y: card.y + 96,
    size: 34,
    weight: 'bold',
    fill: `fill="${theme.ink}"`,
  })
  const bar = `<rect x="${card.x + 26}" y="${card.y + 126}" width="${CARD.width - 52}" height="12" rx="6" fill="${theme.track}"/><rect class="brand" x="${card.x + 26}" y="${card.y + 126}" width="${(CARD.width - 52) * 0.72}" height="12" rx="6"/>`

  return drawCard({ ...card, ...CARD, theme }) + title + amount + bar
}

function writeAction({ lettering, card, theme }) {
  const title = lettering.write('Ready when you are', {
    x: card.x + CARD.width / 2,
    y: card.y + 56,
    size: 19,
    fill: `fill="${theme.ink}"`,
    align: 'middle',
  })
  const button = drawButton({
    lettering,
    x: card.x + 26,
    y: card.y + 88,
    width: CARD.width - 52,
    height: 60,
    label: 'Start workout',
  })

  return drawCard({ ...card, ...CARD, theme }) + title + button
}

export function drawOneDesign({ themeName, layoutName }) {
  const theme = THEMES[themeName]
  const { width, height, cards, swatches } = LAYOUTS[layoutName]
  const [choices, progress, action] = cards
  const lettering = createLettering()
  const colors = Object.values(BRANDS)
  const dots = colors.map(function drawSwatch(color, position) {
    return `<circle cx="${swatches.x + position * 72}" cy="${swatches.y}" r="17" fill="${color}"/>`
  })
  const colorStops = []
  const ringStops = []

  for (const [position, color] of colors.entries()) {
    const start = position * 20
    colorStops.push([start, `fill:${color}`], [start + 16, `fill:${color}`])
    ringStops.push(
      [start, `transform:translateX(${position * 72}px)`],
      [start + 16, `transform:translateX(${position * 72}px)`],
    )
  }

  colorStops.push([100, `fill:${BRANDS.blue}`])
  ringStops.push([100, 'transform:translateX(0)'])

  const movements = [
    writeMovement('brand', { seconds: LOOP_SECONDS, stops: colorStops }),
    writeMovement('ring', { seconds: LOOP_SECONDS, stops: ringStops }),
  ]
  const ring = `<circle class="ring" cx="${swatches.x}" cy="${swatches.y}" r="24" fill="none" stroke="${theme.ink}" stroke-width="3"/>`

  const drawing = [
    writeChoices({ lettering, card: choices, theme }),
    writeProgress({ lettering, card: progress, theme }),
    writeAction({ lettering, card: action, theme }),
    ...dots,
    ring,
  ].join('')

  return writePicture({
    width,
    height,
    title:
      'Switches, a progress bar and a button all change together when the brand color changes',
    styles: `.brand{fill:${BRANDS.blue}}`,
    movements: `.waves{animation:roll 3s linear infinite}@keyframes roll{to{transform:translateX(120px)}}${movements.join('')}`,
    shapes: lettering.writeShapes(),
    drawing,
  })
}
