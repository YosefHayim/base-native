import { drawInvite, drawPreferences, drawTeam, INVITE, TEAM } from './cast.ts'
import { createLettering, type Lettering } from './lettering.ts'
import {
  BRANDS,
  INK,
  type LayoutName,
  MARK_DOT,
  MARK_SHAPE,
  type MovementStop,
  SOFT,
  writeMovement,
  writePicture,
} from './look.ts'
import { drawStage, writeMaterials } from './stage.ts'
import {
  box,
  COLORS,
  createText,
  type DrawingText,
  drawCalendar,
  drawCard,
  drawChart,
  drawCheckbox,
  drawSwitch,
  drawToast,
  type Position,
  place,
} from './ui.ts'

const LOOP_SECONDS = 12
const BALL_RADIUS = 20

export const HERO_LAYOUTS = {
  wide: {
    width: 1200,
    height: 736,
    floor: 610,
    mark: { x: 60, y: 46, size: 44 },
    headline: { x: 60, y: 152, size: 42 },
    invite: { x: 402, y: 270, scale: 1.04 },
    preferences: { x: 40, y: 290, scale: 0.98 },
    calendar: { x: 852, y: 36, scale: 0.98 },
    team: { x: 852, y: 398, scale: 0.98 },
    // The way from the mark to the form that passes over no word.
    way: [
      { x: 140, y: 20 },
      { x: 574, y: 20 },
      { x: 574, y: 250 },
      { x: 835, y: 250 },
      { x: 835, y: 405 },
    ],
    chart: { x: 584, y: 48, width: 236 },
    toast: { x: 44, y: 646, scale: 1 },
  },
  phone: {
    width: 600,
    height: 1296,
    floor: 1200,
    mark: { x: 40, y: 42, size: 52 },
    headline: { x: 40, y: 172, size: 44 },
    invite: { x: 40, y: 286, scale: 1.3 },
    preferences: { x: 40, y: 932, scale: 1 },
    calendar: { x: 386, y: 932, scale: 0.98 },
    team: null,
    way: [
      { x: 140, y: 18 },
      { x: 580, y: 18 },
      { x: 580, y: 459 },
    ],
    chart: null,
    toast: { x: 140, y: 838, scale: 1.3 },
  },
}

type HeroLayout = (typeof HERO_LAYOUTS)[LayoutName]
type TouchPoints = ReturnType<typeof listTouchPoints>

interface Point {
  x: number
  y: number
}

interface Size {
  width: number
  height: number
}

function writeWords({
  lettering,
  layout,
}: {
  lettering: Lettering
  layout: HeroLayout
}) {
  const { mark, headline } = layout
  const scale = mark.size / 72
  const shape = `<path transform="translate(${mark.x - 14 * scale} ${mark.y - 14 * scale}) scale(${scale})" d="${MARK_SHAPE}" fill="${INK}" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>`
  const name = lettering.write('touchmade', {
    x: mark.x + mark.size + 14,
    y: mark.y + mark.size * 0.8,
    size: mark.size * 0.76,
    weight: 'bold',
    fill: `fill="${INK}"`,
  })
  const lines = ['The component library', 'for premium mobile apps'].map(
    function writeLine(line, position) {
      return lettering.write(line, {
        x: headline.x,
        y: headline.y + position * headline.size * 1.16,
        size: headline.size,
        weight: 'bold',
        fill: `fill="${INK}"`,
      })
    },
  )
  const platforms = lettering.write('For React Native and Expo', {
    x: headline.x,
    y: headline.y + headline.size * 2.2,
    size: 22,
    fill: `fill="${SOFT}"`,
  })

  return shape + name + lines.join('') + platforms
}

// Where the ball touches, on the picture.
function listTouchPoints(layout: HeroLayout) {
  const { mark, invite, preferences } = layout
  const markScale = mark.size / 72

  function onInvite(x: number, y: number) {
    return { x: invite.x + x * invite.scale, y: invite.y + y * invite.scale }
  }

  return {
    home: {
      x: mark.x + (MARK_DOT.x - 14) * markScale,
      y: mark.y + (MARK_DOT.y - 14) * markScale,
      scale: (MARK_DOT.radius * markScale) / BALL_RADIUS,
    },
    field: onInvite(250, 134),
    select: onInvite(310, 212),
    option: onInvite(200, 297),
    checkbox: onInvite(34, 292),
    report: {
      x: preferences.x + 274 * preferences.scale,
      y: preferences.y + 131 * preferences.scale,
    },
    send: onInvite(290, 364),
  }
}

function writeFlight(points: TouchPoints, way: Point[]): MovementStop[] {
  const { home } = points

  function at(point: Point, scale = 1) {
    return `transform:translate(${point.x}px,${point.y}px) scale(${scale})`
  }

  // The corners of the way, spread evenly between two moments of the loop.
  function along(corners: Point[], { from, to }: { from: number; to: number }) {
    const step = (to - from) / (corners.length + 1)

    return corners.map(function writeCorner(corner, position): MovementStop {
      return [from + step * (position + 1), at(corner)]
    })
  }

  const wayBack = [...way].reverse()

  return [
    [0, at(home, home.scale)],
    [4, at(home, home.scale)],
    ...along(way, { from: 4, to: 11 }),
    [11, at(points.field)],
    [12, at(points.field, 0.78)],
    [13, at(points.field)],
    [23, at(points.field)],
    [28, at(points.select)],
    [29, at(points.select, 0.78)],
    [31, at(points.select)],
    [37, at(points.option)],
    [39, at(points.option, 0.78)],
    [41, at(points.option)],
    [46, at(points.checkbox)],
    [47.5, at(points.checkbox, 0.78)],
    [49, at(points.checkbox)],
    [55, at(points.report)],
    [56.5, at(points.report, 0.78)],
    [58, at(points.report)],
    [65, at(points.send)],
    [66.5, at(points.send, 0.78)],
    [69, at(points.send)],
    ...along(wayBack, { from: 69, to: 86 }),
    [86, at(home, home.scale)],
    [100, at(home, home.scale)],
  ]
}

// [percent, value] pairs, written into one css property.
function writeSteps(
  property: string,
  steps: [percent: number, value: string | number][],
) {
  return steps.map(function writeStep([percent, value]): MovementStop {
    return [percent, `${property}:${value}`]
  })
}

// Shown only from one moment of the loop to another.
function writeShown(from: number, to: number) {
  return writeSteps('opacity', [
    [0, 0],
    [from, 0],
    [from + 1.5, 1],
    [to, 1],
    [to + 2, 0],
    [100, 0],
  ])
}

function writeHidden(from: number, to: number) {
  return writeSteps('opacity', [
    [0, 1],
    [from, 1],
    [from + 1.5, 0],
    [to, 0],
    [to + 2, 1],
    [100, 1],
  ])
}

// The name is uncovered letter by letter, as it is typed.
function writeTyping(text: DrawingText) {
  const stops: MovementStop[] = [
    [0, 'transform:translateX(170px)'],
    [11, 'transform:translateX(170px)'],
    [11.2, 'transform:translateX(0)'],
  ]

  for (const [position] of [...INVITE.name].entries()) {
    const typed = INVITE.name.slice(0, position + 1)
    const width = text.measure(typed, { size: 15 })
    stops.push([13 + position, `transform:translateX(${width}px)`])
  }

  stops.push([100, 'transform:translateX(170px)'])

  return stops
}

// The new color reaches the parts one after the other, from the button.
function writeColorChange(reachedAt: number): MovementStop[] {
  return [
    [0, `fill:${BRANDS.blue}`],
    [reachedAt, `fill:${BRANDS.blue}`],
    [reachedAt + 4, `fill:${BRANDS.violet}`],
    [93, `fill:${BRANDS.violet}`],
    [98, `fill:${BRANDS.blue}`],
    [100, `fill:${BRANDS.blue}`],
  ]
}

function writeMovements({
  points,
  text,
  way,
}: {
  points: TouchPoints
  text: DrawingText
  way: Point[]
}) {
  const movements = {
    fly: writeFlight(points, way),
    halo: writeShown(9, 69),
    typing: writeTyping(text),
    focusName: writeShown(10, 26),
    focusRole: writeShown(29, 40),
    menu: writeShown(30, 40),
    picked: writeShown(36, 41),
    member: writeHidden(39, 94),
    designer: writeShown(40, 93),
    ticked: writeShown(47, 93),
    switched: writeShown(56.5, 93),
    pressed: writeSteps('transform', [
      [0, 'translateY(0)'],
      [66, 'translateY(0)'],
      [67.5, 'translateY(3px)'],
      [70, 'translateY(0)'],
      [100, 'translateY(0)'],
    ]),
    earlier: writeHidden(64, 93),
    answer: writeSteps('transform', [
      [0, 'translateY(40px)'],
      [68, 'translateY(40px)'],
      [73, 'translateY(0)'],
      [100, 'translateY(0)'],
    ]),
    answerShown: writeShown(68, 92),
    relit: writeSteps('opacity', [
      [0, 0],
      [70, 0],
      [80, 1],
      [93, 1],
      [98, 0],
      [100, 0],
    ]),
    brandNear: writeColorChange(70),
    brandMid: writeColorChange(73),
    brandFar: writeColorChange(76),
  }
  const written = Object.entries(movements).map(function writeOne([
    name,
    stops,
  ]) {
    return writeMovement(name, { seconds: LOOP_SECONDS, stops })
  })

  return written.join('')
}

// What appears on the invitation while somebody fills it in.
function writeInviteChanges(text: DrawingText) {
  const { field, select, checkboxes, name } = INVITE
  const caret = `<path class="focusName" opacity="0" d="M40 ${field.y + 12}v20" stroke="#fff" stroke-width="1.5"/>`
  const cover = `<g class="typing" transform="translate(170 0)"><rect x="39" y="${field.y + 8}" width="130" height="28" fill="${COLORS.card}"/>${caret}</g>`
  const focus = [
    { frame: field, className: 'focusName' },
    { frame: select, className: 'focusRole' },
  ].map(function drawFocus({ frame, className }) {
    const ring = box({
      ...frame,
      height: 44,
      attributes: 'fill="none" stroke="#fff" stroke-width="2"',
    })

    return `<g class="${className}" opacity="0">${ring}</g>`
  })
  const options = ['Admin', 'Designer', 'Member'].map(
    function writeOption(option, position) {
      return text.write(option, { x: 40, y: 264 + position * 38, size: 14 })
    },
  )
  const picked = box({
    x: 30,
    y: 277,
    width: 340,
    height: 32,
    radius: 6,
    attributes: `fill="${COLORS.muted}"`,
  })
  const menu = `<g class="menu" opacity="0">${place({ x: 24, y: 236 }, drawCard({ width: 352, height: 126, radius: 12 }))}<g class="picked" opacity="0">${picked}</g>${options.join('')}</g>`
  const role = [
    { label: 'Member', className: 'member', opacity: 1 },
    { label: 'Designer', className: 'designer', opacity: 0 },
  ].map(function writeRole({ label, className, opacity }) {
    const word = text.write(label, { x: 38, y: select.y + 27 })

    return `<g class="${className}" opacity="${opacity}">${word}</g>`
  })
  const tick = `<g class="ticked" opacity="0">${drawCheckbox({ x: checkboxes.x, y: checkboxes.second, brand: 'brandNear', isChecked: true })}</g>`

  return (
    text.write(name, { x: 38, y: field.y + 27 }) +
    cover +
    role.join('') +
    focus.join('') +
    tick +
    menu
  )
}

function writeToasts({ text, toast }: { text: DrawingText; toast: Position }) {
  const earlier = drawToast(text, {
    width: 320,
    title: 'Invoice 1042 sent',
    line: 'Harbor Studio, €1,240.00',
    brand: 'brandFar',
  })
  const answer = drawToast(text, {
    width: 320,
    title: 'Invite sent',
    line: 'Priya Raman can now join',
    brand: 'brandNear',
  })

  return place(
    toast,
    `<g class="earlier">${earlier}</g><g class="answerShown" opacity="0"><g class="answer">${answer}</g></g>`,
  )
}

// A shade over the parts that stand further back.
function placeFurtherBack(
  position: Position,
  { width, height }: Size,
  drawing: string,
) {
  const veil = box({
    x: 0,
    y: 0,
    width,
    height,
    radius: 18,
    attributes: 'fill="#05060a" opacity=".18"',
  })

  return place(position, drawing + veil)
}

function writeBackParts({
  text,
  layout,
}: {
  text: DrawingText
  layout: HeroLayout
}) {
  const { preferences, calendar, team, chart } = layout
  const switched = `<g class="switched" opacity="0">${drawSwitch({ x: 252, y: 118, brand: 'brandMid', isOn: true })}</g>`
  const parts = [
    placeFurtherBack(
      calendar,
      { width: 320, height: 318 },
      drawCalendar(text, { brand: 'brandFar' }),
    ),
  ]

  if (chart != null) {
    const bars = drawChart(text, { width: chart.width, brand: 'brandFar' })
    parts.push(
      placeFurtherBack(chart, { width: chart.width, height: 164 }, bars),
    )
  }

  if (team != null) {
    const table = drawTeam(text, { brand: 'brandMid' })
    parts.push(placeFurtherBack(team, TEAM, table))
  }

  parts.push(
    place(preferences, drawPreferences(text, { brand: 'brandMid' }) + switched),
  )

  return parts.join('')
}

export function drawHero({ layoutName }: { layoutName: LayoutName }) {
  const layout = HERO_LAYOUTS[layoutName]
  const { width, height, floor, invite, toast } = layout
  const lettering = createLettering()
  const text = createText(lettering)
  const points = listTouchPoints(layout)
  const front =
    drawInvite(text, { brand: 'brandNear' }) + writeInviteChanges(text)
  const ball = `<g class="fly"><g class="halo" opacity="0"><circle r="${BALL_RADIUS * 1.7}" fill="#fff" fill-opacity=".13" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/></g><circle r="${BALL_RADIUS}" fill="url(#ball)"/></g>`
  const scene = [
    drawStage({
      width,
      height,
      floor,
      otherLights: [{ light: 'violetLight', className: 'relit' }],
    }),
    writeWords({ lettering, layout }),
    writeBackParts({ text, layout }),
    place(invite, front),
    writeToasts({ text, toast }),
    ball,
  ].join('')
  const { home } = points

  return writePicture({
    width,
    height,
    title:
      'Touchmade, the component library for premium mobile apps, for React Native and Expo',
    styles: `.brandNear,.brandMid,.brandFar{fill:${BRANDS.blue}}.fly{transform:translate(${home.x}px,${home.y}px) scale(${home.scale})}`,
    movements: writeMovements({ points, text, way: layout.way }),
    shapes: writeMaterials() + lettering.writeShapes(),
    drawing: `<g clip-path="url(#stage)">${scene}</g>`,
  })
}
