import { INK, MARK_DOT, MARK_SHAPE } from './look.mjs'
import { drawShadow } from './stage.mjs'

// Every object is drawn around its own middle at (0, 0) and then placed.
// A shape with a class that starts with "brand" takes the brand color.

export function place({ x, y, scale = 1 }, drawing) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">${drawing}</g>`
}

function box({ x, y, width, height, radius, attributes }) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" ${attributes}/>`
}

export const KEY = { width: 340, height: 124, depth: 34 }

export function drawKey({ lettering, brand, label }) {
  const { width, height, depth } = KEY
  const left = -width / 2
  const top = -height / 2
  const shape = { x: left, width, height, radius: 30 }
  const socket = box({
    x: left - 18,
    y: top + 4,
    width: width + 36,
    height: height + depth + 14,
    radius: 46,
    attributes: 'fill="url(#groove)" stroke="#fff" stroke-opacity=".09"',
  })
  const side =
    box({ ...shape, y: top + depth, attributes: `class="${brand}"` }) +
    box({ ...shape, y: top + depth, attributes: 'fill="url(#side)"' })
  const words = lettering.write(label, {
    x: 0,
    y: 13,
    size: 38,
    weight: 'bold',
    fill: 'fill="#fff"',
    align: 'middle',
  })
  const face =
    box({ ...shape, y: top, attributes: `class="${brand}"` }) +
    box({ ...shape, y: top, attributes: 'fill="url(#gloss)"' }) +
    box({
      x: left + 12,
      y: top + 7,
      width: width - 24,
      height: height - 18,
      radius: 24,
      attributes: 'fill="none" stroke="#fff" stroke-opacity=".22"',
    }) +
    words

  return (
    drawShadow({ x: 0, y: height / 2 + depth + 22, width: 270, height: 40 }) +
    socket +
    side +
    `<g class="keyFace">${face}</g>`
  )
}

// A drop that hangs from the lip of the key, falls and leaves a puddle.
export function drawDrop({ brand, fall, side }) {
  return (
    `<ellipse class="${brand} puddle${side}" cx="0" cy="${fall}" rx="42" ry="8" opacity="0"/>` +
    `<g class="drop${side}" opacity="0"><path class="${brand}" d="M0 -26C6 -12 13 -4 13 6A13 13 0 1 1 -13 6C-13 -4 -6 -12 0 -26Z"/><circle cx="-4" cy="4" r="4" fill="#fff" opacity=".7"/></g>`
  )
}

export const SLIDER = { width: 420, height: 92, knob: 76 }

export function drawSlider({ lettering, brand }) {
  const { width, height, knob } = SLIDER
  const left = -width / 2
  const top = -height / 2
  const groove = box({
    x: left,
    y: top,
    width,
    height,
    radius: height / 2,
    attributes: 'fill="url(#groove)" stroke="#fff" stroke-opacity=".14"',
  })
  const words = [
    { text: 'Slide to pay €48', className: 'ask', x: 34, opacity: 1 },
    { text: 'Paid', className: 'paid', x: -40, opacity: 0 },
  ].map(function writeWords({ text, className, x, opacity }) {
    const written = lettering.write(text, {
      x,
      y: 9,
      size: 25,
      weight: 'bold',
      fill: `fill="${INK}"`,
      align: 'middle',
    })

    return `<g class="${className}" opacity="${opacity}">${written}</g>`
  })
  const middle = left + height / 2
  const handle =
    drawShadow({ x: middle, y: 26, width: 56, height: 22 }) +
    `<circle class="${brand}" cx="${middle}" cy="0" r="${knob / 2}"/>` +
    `<circle cx="${middle}" cy="0" r="${knob / 2}" fill="url(#gloss)"/>` +
    `<path d="M${middle - 14} 0h28m-11 -11l11 11l-11 11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`

  return (
    drawShadow({ x: 0, y: height / 2 + 14, width: 250, height: 26 }) +
    groove +
    words.join('') +
    `<g class="knob">${handle}</g>`
  )
}

// The fibres of torn paper: how far each one stands out of the edge.
const FIBRES = [2, 5, 1, 4, 2, 6, 2, 3, 1, 5, 3, 6, 1, 3, 2, 5, 2, 4]

function writeTornEdge({ y, direction }) {
  const points = FIBRES.map(function writePoint(length, position) {
    const x = -116 + position * 13.6

    return `L${x} ${y}L${x + 6} ${y + length * direction}`
  })

  return points.join('')
}

export const TICKET = { width: 252, stubTop: 70 }

export function drawTicket({ lettering, brand }) {
  const ink = 'fill="#17150f"'
  const soft = 'fill="#6f6a5c"'
  const bottom = TICKET.stubTop
  const bodyShape = `M-126 -196q0 -16 16 -16H110q16 0 16 16V${bottom}H-116${writeTornEdge({ y: bottom, direction: 1 })}L-126 ${bottom}Z`
  const stubShape = `M-126 ${bottom}${writeTornEdge({ y: bottom, direction: 1 })}L126 ${bottom}V${bottom + 104}q0 16 -16 16H-110q-16 0 -16 -16Z`
  const folds = [-78, -52, -26, 0, 26, 52, 78].map(function drawFold(x) {
    return `<path d="M${x} -146v92" stroke="#fff" stroke-opacity=".3" stroke-width="7" stroke-linecap="round"/>`
  })
  const art = `<rect class="${brand}" x="-104" y="-160" width="208" height="120" rx="10"/><rect x="-104" y="-160" width="208" height="120" rx="10" fill="url(#gloss)"/>${folds.join('')}`
  const body =
    `<path d="${bodyShape}" fill="#aaa392" transform="translate(5 0)"/>` +
    `<path d="${bodyShape}" fill="url(#paper)"/>` +
    lettering.write('Cinema Aurora', {
      x: -104,
      y: -178,
      size: 17,
      weight: 'bold',
      fill: ink,
    }) +
    art +
    lettering.write('The Long Thaw', {
      x: -104,
      y: 2,
      size: 27,
      weight: 'bold',
      fill: ink,
    }) +
    lettering.write('Friday 12 March, 20:30', {
      x: -104,
      y: 32,
      size: 16,
      fill: soft,
    })
  const stub =
    `<path d="${stubShape}" fill="#aaa392" transform="translate(5 5)"/>` +
    `<path d="${stubShape}" fill="url(#paper)"/>` +
    lettering.write('Seat', {
      x: -104,
      y: bottom + 38,
      size: 15,
      fill: soft,
    }) +
    lettering.write('F7', {
      x: -104,
      y: bottom + 92,
      size: 50,
      weight: 'bold',
      fill: ink,
    }) +
    lettering.write('Screen 2', {
      x: 104,
      y: bottom + 90,
      size: 17,
      fill: soft,
      align: 'end',
    })

  return (
    drawShadow({ x: 10, y: 205, width: 180, height: 30 }) +
    `<rect class="seam" x="-122" y="${bottom - 6}" width="244" height="14" fill="#ece6da"/>` +
    body +
    `<g class="stubShadow" opacity="0">${drawShadow({ x: 40, y: 250, width: 160, height: 30 })}</g>` +
    `<g class="stub">${stub}</g>` +
    `<path class="seam" d="M-112 ${bottom + 3}H112" stroke="#8a8474" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 9"/>`
  )
}

export const TOGGLE = { width: 196, height: 104, travel: 92 }

export function drawToggle({ brand, isOn = false }) {
  const { width, height, travel } = TOGGLE
  const left = -width / 2
  const track = {
    x: left,
    y: -height / 2,
    width,
    height,
    radius: height / 2,
  }
  let knobX = left + height / 2
  let lit = 0

  if (isOn) {
    knobX += travel
    lit = 1
  }

  const ball = `<ellipse cx="${knobX + 4}" cy="20" rx="52" ry="42" fill="url(#shade)"/><circle cx="${knobX}" cy="0" r="42" fill="url(#ball)"/>`

  return (
    drawShadow({ x: 0, y: height / 2 + 16, width: 130, height: 24 }) +
    box({
      ...track,
      attributes: 'fill="url(#groove)" stroke="#fff" stroke-opacity=".16"',
    }) +
    `<g class="lit" opacity="${lit}">${box({ ...track, attributes: `class="${brand}"` })}${box({ ...track, attributes: 'fill="url(#side)" opacity=".5"' })}</g>` +
    `<g class="thumb">${ball}</g>`
  )
}

// A coin of thick metal with the mark of Touchmade struck into it.
export function drawCoin({ brand, radius }) {
  const depth = [20, 16, 12, 8, 4].map(function drawLayer(offset) {
    return `<circle class="${brand}" cx="${offset}" cy="0" r="${radius}"/><circle cx="${offset}" cy="0" r="${radius}" fill="#000" opacity=".5"/>`
  })
  const scale = (radius * 1.05) / 72
  const mark = `<g transform="scale(${scale}) translate(-50 -50)"><path d="${MARK_SHAPE}" fill="#000" fill-opacity=".28" stroke="#000" stroke-opacity=".12" stroke-width="12" stroke-linejoin="round" transform="translate(3 4)"/><path d="${MARK_SHAPE}" fill="#f4f5ff" stroke="#f4f5ff" stroke-width="12" stroke-linejoin="round"/><circle cx="${MARK_DOT.x}" cy="${MARK_DOT.y}" r="${MARK_DOT.radius}" fill="url(#ball)"/></g>`
  const clip = `coin${radius}`
  const face =
    `<circle class="${brand}" r="${radius}"/>` +
    `<circle r="${radius}" fill="url(#metal)"/>` +
    `<circle class="${brand}" r="${radius * 0.8}"/>` +
    `<circle r="${radius * 0.8}" fill="url(#gloss)"/>` +
    `<circle r="${radius * 0.9}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-dasharray="3 9"/>` +
    mark +
    `<clipPath id="${clip}"><circle r="${radius}"/></clipPath><g clip-path="url(#${clip})"><g class="glint" transform="translate(${-radius * 2.4} 0)"><rect x="${-radius * 0.45}" y="${-radius * 1.6}" width="${radius * 0.9}" height="${radius * 3.2}" fill="url(#glint)" transform="rotate(24)"/></g></g>`

  return `<g class="coin">${depth.join('')}${face}</g>`
}

export function drawBall({ radius }) {
  return `<circle r="${radius}" fill="url(#ball)"/><ellipse cx="${-radius * 0.3}" cy="${-radius * 0.42}" rx="${radius * 0.28}" ry="${radius * 0.18}" fill="#fff"/>`
}
