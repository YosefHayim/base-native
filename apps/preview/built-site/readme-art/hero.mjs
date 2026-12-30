import { createLettering } from './lettering.mjs'
import {
  BRANDS,
  MARK_DOT,
  MARK_SHAPE,
  THEMES,
  writeMovement,
  writePicture,
} from './look.mjs'
import { drawButton, drawCard, drawMarkArrow, drawSwitch } from './parts.mjs'

const LOOP_SECONDS = 14

export const HERO_LAYOUTS = {
  wide: {
    width: 1200,
    height: 600,
    mark: { x: 64, y: 60, size: 56 },
    headline: {
      x: 64,
      y: 208,
      size: 56,
      lineHeight: 64,
      lines: ['React Native', 'components made', 'to be touched'],
    },
    promise: { x: 64, y: 424, size: 21 },
    command: { x: 64, y: 486, width: 330 },
    button: { x: 590, y: 116, width: 262, height: 66 },
    slider: { x: 590, y: 224, width: 262, height: 68 },
    settings: { x: 590, y: 334, width: 262, height: 150 },
    ticket: { x: 884, y: 76, width: 252 },
  },
  phone: {
    width: 600,
    height: 1110,
    mark: { x: 40, y: 40, size: 60 },
    headline: {
      x: 40,
      y: 180,
      size: 60,
      lineHeight: 68,
      lines: ['React Native', 'components made', 'to be touched'],
    },
    promise: { x: 40, y: 376, size: 25 },
    command: null,
    button: { x: 40, y: 468, width: 520, height: 76 },
    slider: { x: 40, y: 568, width: 520, height: 76 },
    settings: { x: 40, y: 668, width: 244, height: 374 },
    ticket: { x: 308, y: 668, width: 252 },
  },
}

function writeMark({ lettering, mark, theme }) {
  const scale = mark.size / 72
  const shape = `<path transform="translate(${mark.x - 14 * scale} ${mark.y - 14 * scale}) scale(${scale})" d="${MARK_SHAPE}" fill="${theme.ink}" stroke="${theme.ink}" stroke-width="12" stroke-linejoin="round"/>`
  const name = lettering.write('touchmade', {
    x: mark.x + mark.size + 16,
    y: mark.y + mark.size * 0.78,
    size: mark.size * 0.72,
    weight: 'bold',
    fill: `fill="${theme.ink}"`,
  })

  return shape + name
}

function writeWords({ lettering, layout, theme, componentCount }) {
  const { headline, promise, command } = layout
  const lines = headline.lines.map(function writeLine(line, position) {
    return lettering.write(line, {
      x: headline.x,
      y: headline.y + position * headline.lineHeight,
      size: headline.size,
      weight: 'bold',
      fill: `fill="${theme.ink}"`,
    })
  })
  const sentences = [
    `${componentCount} components and screens for Expo,`,
    'free and yours to change.',
  ].map(function writeSentence(sentence, position) {
    return lettering.write(sentence, {
      x: promise.x,
      y: promise.y + position * promise.size * 1.45,
      size: promise.size,
      fill: `fill="${theme.soft}"`,
    })
  })
  let pill = ''

  if (command != null) {
    const text = lettering.write('npx touchmade@latest init', {
      x: command.x + 22,
      y: command.y + 33,
      size: 19,
      fill: `fill="${theme.ink}"`,
    })
    pill = drawCard({ ...command, height: 52, theme, radius: 12 }) + text
  }

  return lines.join('') + sentences.join('') + pill
}

function writeSlider({ lettering, slider, theme }) {
  const { x, y, width, height } = slider
  const knob = height - 12
  const middle = x + width / 2 + knob / 2
  const baseline = y + height / 2 + 7
  const ask = lettering.write('Slide to pay €48', {
    x: middle,
    y: baseline,
    size: 19,
    weight: 'bold',
    fill: `fill="${theme.ink}"`,
    align: 'middle',
  })
  const paid = lettering.write('Paid, thank you', {
    x: x + width / 2 - knob / 2,
    y: baseline,
    size: 19,
    weight: 'bold',
    fill: `fill="${theme.ink}"`,
    align: 'middle',
  })

  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="18" fill="${theme.track}"/><g class="ask">${ask}</g><g class="paid" opacity="0">${paid}</g><g class="knob"><rect class="brand" x="${x + 6}" y="${y + 6}" width="${knob}" height="${knob}" rx="13"/>${drawMarkArrow({ x: x + 6 + knob / 2, y: y + height / 2 })}</g>`
}

function writeSettings({ lettering, settings, theme }) {
  const { x, y, width } = settings
  const settingsRows = [
    { label: 'Violet brand', isOn: false },
    { label: 'Reminders', isOn: true },
    { label: 'Face ID', isOn: true },
    { label: 'Offline', isOn: false },
    { label: 'Sounds', isOn: true },
  ]
  const rowsThatFit = settingsRows.slice(0, Math.floor(settings.height / 72))
  const rows = rowsThatFit.map(function writeRow({ label, isOn }, position) {
    const top = y + 26 + position * 68
    const words = lettering.write(label, {
      x: x + 22,
      y: top + 21,
      size: 19,
      fill: `fill="${theme.ink}"`,
    })
    const divider = `<path d="M${x + 22} ${top - 19}H${x + width - 22}" stroke="${theme.edge}"/>`
    const toggle = drawSwitch({ x: x + width - 70, y: top, theme, isOn })

    if (position == 0) {
      return words + toggle
    }

    return divider + words + toggle
  })
  const flicked = `<g class="flicked" opacity="0">${drawSwitch({ x: x + width - 70, y: y + 26, theme, isOn: true })}</g>`

  return drawCard({ ...settings, theme }) + rows.join('') + flicked
}

function writeTicket({ lettering, ticket, theme }) {
  const { x, y, width } = ticket
  const ink = `fill="${theme.ink}"`
  const soft = `fill="${theme.soft}"`
  const curtains = [0, 1, 2].map(function drawCurtain(position) {
    const left = x + 26 + position * 68

    const folds = [8, 20, 32, 44, 56].map(function drawFold(offset) {
      return `<path d="M${left + offset} ${y + 70}v96" stroke="#fff" stroke-opacity=".22" stroke-width="4" stroke-linecap="round"/>`
    })

    return `<path class="brand" opacity="${0.95 - position * 0.2}" d="M${left} ${y + 62}q32 18 64 0v100q-32 22 -64 0z"/>${folds.join('')}`
  })
  const top =
    drawCard({ x, y, width, height: 270, theme }) +
    lettering.write('Cinema Aurora', {
      x: x + 22,
      y: y + 36,
      size: 15,
      weight: 'bold',
      fill: ink,
    }) +
    curtains.join('') +
    lettering.write('The Long Thaw', {
      x: x + 22,
      y: y + 222,
      size: 24,
      weight: 'bold',
      fill: ink,
    }) +
    lettering.write('Fri 12 March, 20:30', {
      x: x + 22,
      y: y + 249,
      size: 15,
      fill: soft,
    })
  const stub =
    drawCard({ x, y: y + 276, width, height: 98, theme }) +
    `<path d="M${x + 16} ${y + 276}H${x + width - 16}" stroke="${theme.soft}" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 10"/>` +
    lettering.write('Seat', { x: x + 22, y: y + 308, size: 14, fill: soft }) +
    lettering.write('F7', {
      x: x + 22,
      y: y + 352,
      size: 40,
      weight: 'bold',
      fill: ink,
    }) +
    lettering.write('Screen 2', {
      x: x + width - 22,
      y: y + 348,
      size: 15,
      fill: soft,
      align: 'end',
    })

  return `${top}<g class="stub">${stub}</g>`
}

function listTouchPoints(layout) {
  const { mark, button, slider, settings, ticket } = layout
  const scale = mark.size / 72
  const knobX = slider.x + slider.height / 2

  return {
    home: {
      x: mark.x + (MARK_DOT.x - 14) * scale,
      y: mark.y + (MARK_DOT.y - 14) * scale,
      radius: MARK_DOT.radius * scale,
    },
    button: {
      x: button.x + button.width * 0.7,
      y: button.y + button.height / 2,
    },
    knob: { x: knobX, y: slider.y + slider.height / 2 },
    end: {
      x: slider.x + slider.width - slider.height / 2,
      y: slider.y + slider.height / 2,
    },
    stub: { x: ticket.x + ticket.width / 2, y: ticket.y + 325 },
    torn: { x: ticket.x + ticket.width / 2 + 14, y: ticket.y + 385 },
    toggle: { x: settings.x + settings.width - 46, y: settings.y + 40 },
  }
}

function writeMovements(layout) {
  const points = listTouchPoints(layout)
  const { home } = points
  const fingerSize = 23 / home.radius

  function at(point, size = fingerSize) {
    return `transform:translate(${point.x}px,${point.y}px) scale(${size})`
  }

  const pressed = fingerSize * 0.72
  const travel = layout.slider.width - layout.slider.height
  const { button } = layout
  const buttonMiddle = `${button.x + button.width / 2}px ${button.y + button.height / 2}px`
  const movements = {
    finger: [
      [0, at(home, 1)],
      [6, at(home, 1)],
      [13, at(points.button)],
      [15, at(points.button, pressed)],
      [20, at(points.button, pressed)],
      [22, at(points.button)],
      [29, at(points.knob)],
      [31, at(points.knob, pressed)],
      [44, at(points.end, pressed)],
      [46, at(points.end)],
      [53, at(points.stub)],
      [55, at(points.stub, pressed)],
      [62, at(points.torn, pressed)],
      [64, at(points.torn)],
      [70, at(points.toggle)],
      [72, at(points.toggle, pressed)],
      [74, at(points.toggle)],
      [84, at(home, 1)],
      [100, at(home, 1)],
    ],
    halo: [
      [0, 'opacity:0'],
      [6, 'opacity:0'],
      [13, 'opacity:1'],
      [76, 'opacity:1'],
      [84, 'opacity:0'],
      [100, 'opacity:0'],
    ],
    press: [
      [0, 'transform:scale(1)'],
      [13, 'transform:scale(1)'],
      [15, 'transform:scale(.94)'],
      [20, 'transform:scale(.94)'],
      [23, 'transform:scale(1.02)'],
      [26, 'transform:scale(1)'],
      [100, 'transform:scale(1)'],
    ],
    surge: [
      [0, 'transform:translateY(0)'],
      [14, 'transform:translateY(0)'],
      [19, `transform:translateY(-${button.height * 0.7}px)`],
      [30, 'transform:translateY(0)'],
      [100, 'transform:translateY(0)'],
    ],
    knob: [
      [0, 'transform:translateX(0)'],
      [31, 'transform:translateX(0)'],
      [44, `transform:translateX(${travel}px)`],
      [92, `transform:translateX(${travel}px)`],
      [96, 'transform:translateX(0)'],
      [100, 'transform:translateX(0)'],
    ],
    ask: [
      [0, 'opacity:1'],
      [32, 'opacity:1'],
      [38, 'opacity:0'],
      [95, 'opacity:0'],
      [99, 'opacity:1'],
      [100, 'opacity:1'],
    ],
    paid: [
      [0, 'opacity:0'],
      [43, 'opacity:0'],
      [46, 'opacity:1'],
      [91, 'opacity:1'],
      [93, 'opacity:0'],
      [100, 'opacity:0'],
    ],
    stub: [
      [0, 'transform:translate(0,0) rotate(0deg)'],
      [55, 'transform:translate(0,0) rotate(0deg)'],
      [62, 'transform:translate(14px,60px) rotate(7deg)'],
      [66, 'transform:translate(10px,44px) rotate(5deg)'],
      [90, 'transform:translate(10px,44px) rotate(5deg)'],
      [96, 'transform:translate(0,0) rotate(0deg)'],
      [100, 'transform:translate(0,0) rotate(0deg)'],
    ],
    flicked: [
      [0, 'opacity:0'],
      [71, 'opacity:0'],
      [73, 'opacity:1'],
      [92, 'opacity:1'],
      [95, 'opacity:0'],
      [100, 'opacity:0'],
    ],
    brand: [
      [0, `fill:${BRANDS.blue}`],
      [71, `fill:${BRANDS.blue}`],
      [76, `fill:${BRANDS.violet}`],
      [92, `fill:${BRANDS.violet}`],
      [97, `fill:${BRANDS.blue}`],
      [100, `fill:${BRANDS.blue}`],
    ],
  }
  const written = Object.entries(movements).map(function writeOne([
    name,
    stops,
  ]) {
    return writeMovement(name, { seconds: LOOP_SECONDS, stops })
  })
  const ticket = layout.ticket
  const stubMiddle = `${ticket.x + ticket.width / 2}px ${ticket.y + 325}px`

  return {
    points,
    styles: `.brand{fill:${BRANDS.blue}}.finger{transform:translate(${home.x}px,${home.y}px)}.halo{opacity:0}.press{transform-origin:${buttonMiddle}}.stub{transform-origin:${stubMiddle}}`,
    movements: `.waves{animation:roll 3s linear infinite}@keyframes roll{to{transform:translateX(120px)}}${written.join('')}`,
  }
}

export function drawHero({ themeName, layoutName, componentCount }) {
  const theme = THEMES[themeName]
  const layout = HERO_LAYOUTS[layoutName]
  const { width, height, button, slider, settings, ticket } = layout
  const lettering = createLettering()
  const { points, styles, movements } = writeMovements(layout)
  const buttonDrawing = drawButton({
    lettering,
    ...button,
    label: 'Continue',
  })
  const glowX = ticket.x + ticket.width / 4
  const drawing = [
    `<rect width="${width}" height="${height}" rx="28" fill="${theme.stage}"/>`,
    `<radialGradient id="light"><stop offset="0" stop-color="${BRANDS.violet}" stop-opacity="${theme.glow}"/><stop offset="1" stop-color="${BRANDS.violet}" stop-opacity="0"/></radialGradient>`,
    `<ellipse cx="${glowX - 60}" cy="${ticket.y + 160}" rx="${Math.min(420, width - glowX + 60)}" ry="${Math.min(320, ticket.y + 160)}" fill="url(#light)"/>`,
    writeMark({ lettering, mark: layout.mark, theme }),
    writeWords({ lettering, layout, theme, componentCount }),
    `<g class="press">${buttonDrawing}</g>`,
    writeSlider({ lettering, slider, theme }),
    writeSettings({ lettering, settings, theme }),
    writeTicket({ lettering, ticket, theme }),
    `<g class="finger"><circle class="halo" r="${points.home.radius * 1.7}" fill="${theme.ink}" fill-opacity=".14" stroke="#fff" stroke-opacity=".7" stroke-width="${points.home.radius / 9}"/><circle r="${points.home.radius}" fill="${theme.ink}"/></g>`,
  ].join('')

  return writePicture({
    width,
    height,
    title: `Touchmade: ${componentCount} React Native components. The dot of its mark presses a button, slides to pay, tears a ticket and changes the brand color`,
    styles,
    movements,
    shapes: lettering.writeShapes(),
    drawing,
  })
}
