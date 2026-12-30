import { createLettering } from './lettering.mjs'
import {
  BRANDS,
  INK,
  MARK_DOT,
  MARK_SHAPE,
  SOFT,
  writeMovement,
  writePicture,
} from './look.mjs'
import {
  drawBall,
  drawCoin,
  drawDrop,
  drawKey,
  drawSlider,
  drawTicket,
  drawToggle,
  KEY,
  place,
  SLIDER,
  TOGGLE,
} from './objects.mjs'
import { drawShadow, drawStage, writeMaterials } from './stage.mjs'

const LOOP_SECONDS = 14
const BALL_RADIUS = 34

export const HERO_LAYOUTS = {
  wide: {
    width: 1200,
    height: 680,
    floor: 500,
    mark: { x: 60, y: 54, size: 44 },
    headline: { x: 60, y: 170, size: 46 },
    coin: { x: 772, y: 112, radius: 146 },
    key: { x: 456, y: 366, scale: 1.14 },
    slider: { x: 340, y: 598, scale: 1.24 },
    toggle: { x: 790, y: 564, scale: 1.08 },
    ticket: { x: 1012, y: 356, scale: 1.2 },
  },
  phone: {
    width: 600,
    height: 1120,
    floor: 900,
    mark: { x: 40, y: 42, size: 52 },
    headline: { x: 40, y: 178, size: 44 },
    coin: { x: 540, y: 372, radius: 112 },
    key: { x: 222, y: 448, scale: 1 },
    slider: { x: 300, y: 1028, scale: 1.2 },
    toggle: { x: 148, y: 720, scale: 1.02 },
    ticket: { x: 430, y: 726, scale: 0.98 },
  },
}

function writeWords({ lettering, layout, componentCount }) {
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
  const lines = ['React Native components', 'made to be touched'].map(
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
  const count = lettering.write(`${componentCount} of them, free for Expo`, {
    x: headline.x,
    y: headline.y + headline.size * 2.2,
    size: 22,
    fill: `fill="${SOFT}"`,
  })

  return shape + name + lines.join('') + count
}

// Where the ball touches each object, on the picture.
function listTouchPoints(layout) {
  const { mark, key, slider, toggle, ticket } = layout
  const markScale = mark.size / 72
  const sliderStart = -SLIDER.width / 2 + SLIDER.height / 2

  return {
    home: {
      x: mark.x + (MARK_DOT.x - 14) * markScale,
      y: mark.y + (MARK_DOT.y - 14) * markScale,
      scale: (MARK_DOT.radius * markScale) / BALL_RADIUS,
    },
    key: { x: key.x + 118 * key.scale, y: key.y - 26 },
    knob: { x: slider.x + sliderStart * slider.scale, y: slider.y - 12 },
    end: { x: slider.x - sliderStart * slider.scale, y: slider.y - 12 },
    stub: { x: ticket.x + 34, y: ticket.y + 108 * ticket.scale },
    torn: { x: ticket.x + 60, y: ticket.y + 148 * ticket.scale },
    toggle: {
      x: toggle.x + (-TOGGLE.width / 2 + TOGGLE.height / 2) * toggle.scale,
      y: toggle.y - 16,
    },
    switched: {
      x:
        toggle.x +
        (-TOGGLE.width / 2 + TOGGLE.height / 2 + TOGGLE.travel) * toggle.scale,
      y: toggle.y - 16,
    },
  }
}

function writeFlight(points) {
  const { home } = points

  function at(point, scale = 1) {
    return `transform:translate(${point.x}px,${point.y}px) scale(${scale})`
  }

  // The highest point of a hop between two places.
  function over(from, to) {
    const x = (from.x + to.x) / 2
    const y = Math.max(60, Math.min(from.y, to.y) - 130)

    return at({ x, y }, 1.18)
  }

  return [
    [0, at(home, home.scale)],
    [5, at(home, home.scale)],
    [8, over(home, points.key)],
    [12, at(points.key)],
    [14, at({ x: points.key.x, y: points.key.y + 30 })],
    [20, at({ x: points.key.x, y: points.key.y + 30 })],
    [22, at(points.key)],
    [25, over(points.key, points.knob)],
    [29, at(points.knob)],
    [31, at(points.knob)],
    [43, at(points.end)],
    [46, over(points.end, points.stub)],
    [50, at(points.stub)],
    [52, at(points.stub)],
    [58, at(points.torn)],
    [61, over(points.torn, points.toggle)],
    [66, at(points.toggle)],
    [68, at(points.toggle)],
    [72, at(points.switched)],
    [76, at(points.switched)],
    [81, over(points.switched, home)],
    [86, at(home, home.scale)],
    [100, at(home, home.scale)],
  ]
}

function writeSquash() {
  const round = 'transform:scale(1,1)'
  const flat = 'transform:scale(1.28,.72)'
  const landings = [12, 29, 50, 66, 86]
  const stops = [[0, round]]

  for (const landing of landings) {
    stops.push(
      [landing - 2, 'transform:scale(.88,1.14)'],
      [landing + 0.6, flat],
      [landing + 2.4, round],
    )
  }

  stops.push([100, round])

  return stops
}

// The new color reaches the objects one after the other, from the switch.
function writeColorChange(reachedAt) {
  return [
    [0, `fill:${BRANDS.blue}`],
    [reachedAt, `fill:${BRANDS.blue}`],
    [reachedAt + 3, `fill:${BRANDS.violet}`],
    [93, `fill:${BRANDS.violet}`],
    [98, `fill:${BRANDS.blue}`],
    [100, `fill:${BRANDS.blue}`],
  ]
}

// [percent, value] pairs, written into one css property.
function writeSteps(property, steps) {
  return steps.map(function writeStep([percent, value]) {
    return [percent, `${property}:${value}`]
  })
}

function writeDropMovements({ side, start, fall }) {
  return {
    [`drop${side}`]: [
      [0, 'transform:translateY(0) scale(.2);opacity:0'],
      [start, 'transform:translateY(0) scale(.2);opacity:0'],
      [start + 6, 'transform:translateY(16px) scale(1.15,1.3);opacity:1'],
      [start + 12, `transform:translateY(${fall - 8}px) scale(1);opacity:1`],
      [start + 13, `transform:translateY(${fall}px) scale(1.5,.2);opacity:0`],
      [100, `transform:translateY(${fall}px) scale(.2);opacity:0`],
    ],
    [`puddle${side}`]: writeSteps('opacity', [
      [0, 0],
      [start + 12, 0],
      [start + 14, 0.85],
      [86, 0.85],
      [95, 0],
      [100, 0],
    ]),
  }
}

function writeMovements({ layout, points, fall }) {
  const { coin, toggle } = layout
  const travel = SLIDER.width - SLIDER.height
  const movements = {
    fly: writeFlight(points),
    squash: writeSquash(),
    ballShadow: writeSteps('opacity', [
      [0, 0],
      [8, 1],
      [81, 1],
      [86, 0],
      [100, 0],
    ]),
    keyFace: writeSteps('transform', [
      [0, 'translateY(0)'],
      [12, 'translateY(0)'],
      [14, 'translateY(30px)'],
      [20, 'translateY(30px)'],
      [22.5, 'translateY(-7px)'],
      [24.5, 'translateY(3px)'],
      [26, 'translateY(0)'],
      [100, 'translateY(0)'],
    ]),
    ...writeDropMovements({ side: 'Left', start: 15, fall }),
    ...writeDropMovements({ side: 'Right', start: 20, fall }),
    knob: writeSteps('transform', [
      [0, 'translateX(0)'],
      [31, 'translateX(0)'],
      [43, `translateX(${travel}px)`],
      [91, `translateX(${travel}px)`],
      [97, 'translateX(0)'],
      [100, 'translateX(0)'],
    ]),
    ask: writeSteps('opacity', [
      [0, 1],
      [32, 1],
      [37, 0],
      [93, 0],
      [96, 1],
      [100, 1],
    ]),
    paid: writeSteps('opacity', [
      [0, 0],
      [40, 0],
      [44, 1],
      [91, 1],
      [94, 0],
      [100, 0],
    ]),
    stub: writeSteps('transform', [
      [0, 'translate(0,0) rotate(0deg)'],
      [52, 'translate(0,0) rotate(0deg)'],
      [55, 'translate(8px,12px) rotate(5deg)'],
      [60, 'translate(30px,48px) rotate(16deg)'],
      [62, 'translate(30px,38px) rotate(11deg)'],
      [64, 'translate(30px,44px) rotate(13deg)'],
      [91, 'translate(30px,44px) rotate(13deg)'],
      [98, 'translate(0,0) rotate(0deg)'],
      [100, 'translate(0,0) rotate(0deg)'],
    ]),
    seam: writeSteps('opacity', [
      [0, 1],
      [52, 1],
      [53, 0],
      [97, 0],
      [98, 1],
      [100, 1],
    ]),
    stubShadow: writeSteps('opacity', [
      [0, 0],
      [53, 0],
      [60, 1],
      [91, 1],
      [97, 0],
      [100, 0],
    ]),
    thumb: writeSteps('transform', [
      [0, 'translateX(0)'],
      [68, 'translateX(0)'],
      [72, `translateX(${TOGGLE.travel}px)`],
      [92, `translateX(${TOGGLE.travel}px)`],
      [97, 'translateX(0)'],
      [100, 'translateX(0)'],
    ]),
    lit: writeSteps('opacity', [
      [0, 0],
      [68, 0],
      [72, 1],
      [92, 1],
      [97, 0],
      [100, 0],
    ]),
    wave: [
      [0, 'transform:scale(0);opacity:0'],
      [70, 'transform:scale(0);opacity:0'],
      [72, 'transform:scale(.1);opacity:1'],
      [84, 'transform:scale(1);opacity:0'],
      [100, 'transform:scale(1);opacity:0'],
    ],
    relit: writeSteps('opacity', [
      [0, 0],
      [71, 0],
      [80, 1],
      [93, 1],
      [98, 0],
      [100, 0],
    ]),
    brandNear: writeColorChange(72),
    brandMid: writeColorChange(75),
    brandFar: writeColorChange(78),
    coin: writeSteps('transform', [
      [0, 'scaleX(1)'],
      [34, 'scaleX(1)'],
      [42, 'scaleX(.08)'],
      [50, 'scaleX(1)'],
      [76, 'scaleX(1)'],
      [81, 'scaleX(.08)'],
      [86, 'scaleX(1)'],
      [100, 'scaleX(1)'],
    ]),
    glint: writeSteps('transform', [
      [0, `translateX(${-coin.radius * 2.4}px)`],
      [8, `translateX(${-coin.radius * 2.4}px)`],
      [24, `translateX(${coin.radius * 2.4}px)`],
      [73, `translateX(${coin.radius * 2.4}px)`],
      [74, `translateX(${-coin.radius * 2.4}px)`],
      [90, `translateX(${coin.radius * 2.4}px)`],
      [100, `translateX(${coin.radius * 2.4}px)`],
    ]),
  }
  const written = Object.entries(movements).map(function writeOne([
    name,
    stops,
  ]) {
    return writeMovement(name, { seconds: LOOP_SECONDS, stops })
  })
  const { home } = points
  const styles = [
    `.brandNear,.brandMid,.brandFar{fill:${BRANDS.blue}}`,
    `.fly{transform:translate(${home.x}px,${home.y}px) scale(${home.scale})}`,
    `.squash{transform-origin:0 ${BALL_RADIUS}px}`,
    `.stub{transform-origin:0 70px}`,
    `.wave{transform-origin:${toggle.x}px ${toggle.y}px;opacity:0}`,
  ]

  return { styles: styles.join(''), movements: written.join('') }
}

export function drawHero({ layoutName, componentCount }) {
  const layout = HERO_LAYOUTS[layoutName]
  const { width, height, floor, coin, key, slider, toggle, ticket } = layout
  const lettering = createLettering()
  const points = listTouchPoints(layout)
  const lip = (KEY.height / 2 + KEY.depth) * key.scale
  const fall = 56
  const { styles, movements } = writeMovements({ layout, points, fall })
  const drops = [
    { side: 'Left', x: -104 },
    { side: 'Right', x: 76 },
  ].map(function drawOneDrop({ side, x }) {
    const drop = drawDrop({ brand: 'brandNear', fall, side })

    return place({ x: key.x + x * key.scale, y: key.y + lip }, drop)
  })
  const ball = `<g class="fly"><g class="ballShadow" opacity="0">${drawShadow({ x: 18, y: 46, width: 46, height: 20 })}</g><g class="squash">${drawBall({ radius: BALL_RADIUS })}</g></g>`
  const scene = [
    drawStage({
      width,
      height,
      floor,
      otherLights: [{ light: 'violetLight', className: 'relit' }],
    }),
    place(coin, drawCoin({ brand: 'brandFar', radius: coin.radius })),
    writeWords({ lettering, layout, componentCount }),
    place(key, drawKey({ lettering, brand: 'brandNear', label: 'Continue' })),
    drops.join(''),
    place(slider, drawSlider({ lettering, brand: 'brandMid' })),
    place(toggle, drawToggle({ brand: 'brandNear' })),
    place(ticket, drawTicket({ lettering, brand: 'brandMid' })),
    `<circle class="wave" cx="${toggle.x}" cy="${toggle.y}" r="${width * 0.8}" fill="url(#violetLight)"/>`,
    ball,
  ].join('')

  return writePicture({
    width,
    height,
    title: `Touchmade: ${componentCount} React Native components. The dot of its mark presses a key, slides to pay, tears a ticket and flips the switch that changes the brand color`,
    styles,
    movements,
    shapes: writeMaterials() + lettering.writeShapes(),
    drawing: `<g clip-path="url(#stage)">${scene}</g>`,
  })
}
