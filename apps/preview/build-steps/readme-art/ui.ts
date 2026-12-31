// The components of Touchmade in their dark look, drawn after their pages on
// touchmade.dev. A shape with a class that starts with "brand" takes the brand
// color. Every drawing starts at its own top left corner and is then placed.

import type { Lettering } from './lettering.ts'

// The words of one picture, written in the tones of the components.
export type DrawingText = ReturnType<typeof createText>

// The looks of a badge of the library.
export type BadgeKind = 'primary' | 'secondary' | 'outline'

type Tone = keyof typeof COLORS

export interface Position {
  x: number
  y: number
  scale?: number
}

interface Point {
  x: number
  y: number
}

interface Frame {
  x: number
  y: number
  width: number
  height?: number
}

interface BoxShape extends Point {
  width: number
  height: number
  radius?: number
  attributes: string
}

interface TextPlace extends Point {
  size?: number
  tone?: Tone
  weight?: 'regular' | 'bold'
  align?: 'middle' | 'end'
}

export const COLORS = {
  card: '#0d0d10',
  edge: '#26262c',
  field: '#3f3f46',
  muted: '#27272a',
  ink: '#fafafa',
  soft: '#a1a1aa',
  faint: '#71717a',
}

export function place({ x, y, scale = 1 }: Position, drawing: string) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">${drawing}</g>`
}

export function box({ x, y, width, height, radius = 8, attributes }: BoxShape) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" ${attributes}/>`
}

// Text in the sizes and tones of the components.
export function createText(lettering: Lettering) {
  function write(
    text: string,
    { x, y, size = 15, tone = 'ink', weight, align }: TextPlace,
  ) {
    const color = COLORS[tone]

    return lettering.write(text, {
      x,
      y,
      size,
      weight,
      align,
      fill: `fill="${color}"`,
    })
  }

  return { write, measure: lettering.measure }
}

// Many thin layers, each a little larger, make one soft shadow.
export function drawCard({
  width,
  height,
  radius = 18,
}: {
  width: number
  height: number
  radius?: number
}) {
  const shadows = [2, 6, 10, 14, 19, 25, 32].map(function drawLayer(spread) {
    return box({
      x: -spread * 0.6,
      y: 10 - spread * 0.2,
      width: width + spread * 1.2,
      height: height + spread * 0.8,
      radius: radius + spread,
      attributes: 'fill="#000" opacity=".09"',
    })
  })
  const face = box({
    x: 0,
    y: 0,
    width,
    height,
    radius,
    attributes: `fill="${COLORS.card}" stroke="${COLORS.edge}" stroke-width="1.5"`,
  })

  return shadows.join('') + face
}

export function drawHeading(
  text: DrawingText,
  { title, line }: { title: string; line: string },
) {
  return (
    text.write(title, { x: 24, y: 40, size: 19, weight: 'bold' }) +
    text.write(line, { x: 24, y: 63, size: 14, tone: 'soft' })
  )
}

export function drawFieldFrame({ x, y, width, height = 44 }: Frame) {
  return box({
    x,
    y,
    width,
    height,
    attributes: `fill="${COLORS.card}" stroke="${COLORS.field}" stroke-width="1.5"`,
  })
}

export function drawChevron({ x, y }: Point) {
  return `<path d="M${x - 5} ${y - 2.5}l5 5l5 -5" fill="none" stroke="${COLORS.soft}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
}

export function drawButton(
  text: DrawingText,
  {
    x,
    y,
    width,
    height = 44,
    label,
    brand,
  }: Frame & { label: string; brand: string },
) {
  return (
    box({ x, y, width, height, attributes: `class="${brand}"` }) +
    text.write(label, {
      x: x + width / 2,
      y: y + height / 2 + 5.5,
      weight: 'bold',
      align: 'middle',
    })
  )
}

function drawTick({ x, y }: Point) {
  return `<path d="M${x + 4.5} ${y + 10.5}l4 4l7 -8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
}

export function drawCheckbox({
  x,
  y,
  brand,
  isChecked,
}: Point & { brand: string; isChecked: boolean }) {
  const shape = { x, y, width: 20, height: 20, radius: 5 }

  if (isChecked) {
    return (
      box({ ...shape, attributes: `class="${brand}"` }) + drawTick({ x, y })
    )
  }

  return box({
    ...shape,
    attributes: `fill="none" stroke="${COLORS.faint}" stroke-width="1.5"`,
  })
}

export function drawRadio({
  x,
  y,
  brand,
  isChosen,
}: Point & { brand: string; isChosen: boolean }) {
  const ring = `<circle cx="${x + 10}" cy="${y + 10}" r="9.5" fill="none" stroke="${COLORS.faint}" stroke-width="1.5"/>`

  if (isChosen) {
    return `<circle class="${brand}" cx="${x + 10}" cy="${y + 10}" r="10"/><circle cx="${x + 10}" cy="${y + 10}" r="4" fill="#fff"/>`
  }

  return ring
}

export function drawSwitch({
  x,
  y,
  brand,
  isOn,
}: Point & { brand: string; isOn: boolean }) {
  const shape = { x, y, width: 44, height: 26, radius: 13 }

  if (isOn) {
    return (
      box({ ...shape, attributes: `class="${brand}"` }) +
      `<circle cx="${x + 31}" cy="${y + 13}" r="10" fill="#fff"/>`
    )
  }

  return (
    box({ ...shape, attributes: 'fill="#52525b"' }) +
    `<circle cx="${x + 13}" cy="${y + 13}" r="10" fill="${COLORS.card}"/>`
  )
}

export function drawSlider({
  x,
  y,
  width,
  brand,
  share,
}: Point & { width: number; brand: string; share: number }) {
  const reached = width * share

  return (
    box({
      x,
      y: y - 3,
      width,
      height: 6,
      radius: 3,
      attributes: `fill="${COLORS.muted}"`,
    }) +
    box({
      x,
      y: y - 3,
      width: reached,
      height: 6,
      radius: 3,
      attributes: `class="${brand}"`,
    }) +
    `<circle cx="${x + reached}" cy="${y}" r="10" fill="#fff"/><circle class="${brand}" cx="${x + reached}" cy="${y}" r="4"/>`
  )
}

export function drawTabs(
  text: DrawingText,
  { x, y, width, labels }: Point & { width: number; labels: string[] },
) {
  const tabWidth = (width - 8) / labels.length
  const track = box({
    x,
    y,
    width,
    height: 38,
    radius: 10,
    attributes: `fill="${COLORS.muted}"`,
  })
  const chosen = box({
    x: x + 4,
    y: y + 4,
    width: tabWidth,
    height: 30,
    radius: 7,
    attributes: `fill="${COLORS.card}"`,
  })
  const words = labels.map(function writeTab(label, position) {
    let tone: Tone = 'soft'

    if (position == 0) {
      tone = 'ink'
    }

    return text.write(label, {
      x: x + 4 + tabWidth * (position + 0.5),
      y: y + 24,
      size: 13,
      tone,
      weight: 'bold',
      align: 'middle',
    })
  })

  return track + chosen + words.join('')
}

export function drawBadge(
  text: DrawingText,
  {
    right,
    y,
    label,
    kind,
    brand,
  }: {
    right: number
    y: number
    label: string
    kind: BadgeKind
    brand: string
  },
) {
  const width = text.measure(label, { size: 12, weight: 'bold' }) + 20
  const x = right - width
  const looks = {
    primary: `class="${brand}"`,
    secondary: `fill="${COLORS.muted}"`,
    outline: `fill="none" stroke="${COLORS.field}"`,
  }

  return (
    box({ x, y, width, height: 24, radius: 12, attributes: looks[kind] }) +
    text.write(label, {
      x: x + width / 2,
      y: y + 16.5,
      size: 12,
      weight: 'bold',
      align: 'middle',
    })
  )
}

const PEOPLE_COLORS: Record<string, string> = {
  NK: '#3b3f5c',
  ML: '#4a3a55',
  JO: '#2f4a48',
  TL: '#534232',
}

export function drawAvatar(
  text: DrawingText,
  {
    x,
    y,
    initials,
    radius = 18,
  }: Point & { initials: string; radius?: number },
) {
  const color = PEOPLE_COLORS[initials] ?? COLORS.muted

  return (
    `<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}" stroke="${COLORS.card}" stroke-width="3"/>` +
    text.write(initials, {
      x,
      y: y + radius * 0.26,
      size: radius * 0.72,
      weight: 'bold',
      align: 'middle',
    })
  )
}

export function drawAvatarGroup(text: DrawingText, { x, y }: Point) {
  const people = ['ML', 'JO', 'TL', 'NK', '+8'].map(
    function drawPerson(initials, position) {
      return drawAvatar(text, { x: x + 18 + position * 28, y, initials })
    },
  )

  return people.join('')
}

export function drawToast(
  text: DrawingText,
  {
    width,
    title,
    line,
    brand,
  }: { width: number; title: string; line: string; brand: string },
) {
  return (
    drawCard({ width, height: 62, radius: 14 }) +
    `<circle class="${brand}" cx="32" cy="31" r="11"/>` +
    `<path d="M27 31.5l3.5 3.5l6 -7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
    text.write(title, { x: 56, y: 27, size: 14, weight: 'bold' }) +
    text.write(line, { x: 56, y: 46, size: 13, tone: 'soft' })
  )
}

function drawChevronSide({ x, y, direction }: Point & { direction: 1 | -1 }) {
  return `<path d="M${x} ${y - 5}l${5 * direction} 5l${-5 * direction} 5" fill="none" stroke="${COLORS.soft}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
}

// May 2027 starts on a Saturday. The chosen days run from the 12th to the 15th.
export function drawCalendar(text: DrawingText, { brand }: { brand: string }) {
  const column = 40
  const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(
    function writeWeekday(day, position) {
      const x = 40 + position * column

      return text.write(day, {
        x,
        y: 86,
        size: 12,
        tone: 'faint',
        align: 'middle',
      })
    },
  )
  const chosenRow = 173
  const range =
    box({
      x: 144,
      y: chosenRow,
      width: 152,
      height: 34,
      attributes: `fill="${COLORS.muted}"`,
    }) +
    box({
      x: 144,
      y: chosenRow,
      width: 32,
      height: 34,
      attributes: `class="${brand}"`,
    }) +
    box({
      x: 264,
      y: chosenRow,
      width: 32,
      height: 34,
      attributes: `class="${brand}"`,
    })
  const days = [...Array(31).keys()].map(function writeDay(index) {
    const day = index + 1
    const slot = day + 5
    const x = 40 + (slot % 7) * column
    const y = 118 + Math.floor(slot / 7) * 36

    return text.write(String(day), { x, y: y + 5, size: 13, align: 'middle' })
  })

  // The last days of April and the first of June fill the weeks.
  const otherMonths = [
    ...[25, 26, 27, 28, 29, 30].map(function placeApril(day, column) {
      return { day, column, row: 0 }
    }),
    ...[1, 2, 3, 4, 5].map(function placeJune(day, index) {
      return { day, column: index + 2, row: 5 }
    }),
  ].map(function writeOtherDay({ day, column: weekColumn, row }) {
    return text.write(String(day), {
      x: 40 + weekColumn * column,
      y: 123 + row * 36,
      size: 13,
      tone: 'faint',
      align: 'middle',
    })
  })

  return (
    drawCard({ width: 320, height: 318 }) +
    text.write('May 2027', {
      x: 160,
      y: 44,
      size: 15,
      weight: 'bold',
      align: 'middle',
    }) +
    drawChevronSide({ x: 40, y: 39, direction: -1 }) +
    drawChevronSide({ x: 280, y: 39, direction: 1 }) +
    weekdays.join('') +
    range +
    days.join('') +
    otherMonths.join('')
  )
}

export function drawChart(
  text: DrawingText,
  { width, brand }: { width: number; brand: string },
) {
  const inner = width - 40
  const shares = [0.42, 0.55, 0.5, 0.68, 0.6, 0.82, 0.96]
  const step = inner / shares.length
  const bars = shares.map(function drawBar(share, position) {
    const height = 62 * share

    return box({
      x: 20 + position * step + 4,
      y: 148 - height,
      width: step - 8,
      height,
      radius: 4,
      attributes: `class="${brand}"`,
    })
  })

  return (
    drawCard({ width, height: 164 }) +
    drawTabs(text, {
      x: 14,
      y: 14,
      width: width - 28,
      labels: ['Week', 'Month', 'Year'],
    }) +
    bars.join('')
  )
}
