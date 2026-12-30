import { createLettering } from './lettering.mjs'
import { BRANDS, writeMovement, writePicture } from './look.mjs'
import {
  drawBall,
  drawCoin,
  drawKey,
  drawSlider,
  drawToggle,
  place,
} from './objects.mjs'
import { drawStage, writeMaterials } from './stage.mjs'

const LOOP_SECONDS = 15

const LAYOUTS = {
  wide: {
    width: 1200,
    height: 440,
    floor: 300,
    key: { x: 232, y: 164, scale: 0.86 },
    coin: { x: 600, y: 164, radius: 116 },
    toggle: { x: 964, y: 108, scale: 0.9 },
    slider: { x: 964, y: 240, scale: 0.82 },
    balls: { x: 456, y: 378, gap: 72 },
  },
  phone: {
    width: 600,
    height: 830,
    floor: 640,
    key: { x: 300, y: 312, scale: 1 },
    coin: { x: 162, y: 134, radius: 98 },
    toggle: { x: 436, y: 134, scale: 1 },
    slider: { x: 300, y: 540, scale: 1.14 },
    balls: { x: 108, y: 730, gap: 96 },
  },
}

export function drawOneDesign({ layoutName }) {
  const layout = LAYOUTS[layoutName]
  const { width, height, floor, key, coin, toggle, slider, balls } = layout
  const lettering = createLettering()
  const colors = Object.values(BRANDS)
  const swatches = colors.map(function drawSwatch(color, position) {
    const place = `translate(${balls.x + position * balls.gap} ${balls.y})`

    return `<g transform="${place}"><ellipse cx="3" cy="18" rx="28" ry="14" fill="url(#shade)"/><circle r="21" fill="${color}"/><circle r="21" fill="url(#gloss)"/></g>`
  })
  const colorStops = []
  const ballStops = []

  for (const [position, color] of colors.entries()) {
    const start = position * 20
    const spot = `transform:translate(${balls.x + position * balls.gap}px,${balls.y - 8}px)`
    const hop = `transform:translate(${balls.x + (position + 0.5) * balls.gap}px,${balls.y - 56}px)`

    colorStops.push([start + 2, `fill:${color}`], [start + 18, `fill:${color}`])
    ballStops.push([start, spot], [start + 14, spot])

    if (position < colors.length - 1) {
      ballStops.push([start + 17, hop])
    }
  }

  colorStops.push([100, `fill:${BRANDS.blue}`])
  ballStops.push([100, `transform:translate(${balls.x}px,${balls.y - 8}px)`])

  const otherColors = Object.keys(BRANDS).slice(1)
  const lampMovements = otherColors.map(
    function writeLampMovement(name, index) {
      const start = (index + 1) * 20
      const stops = [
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
    writeMovement('picker', { seconds: LOOP_SECONDS, stops: ballStops }),
  ]
  const drawing = [
    drawStage({ width, height, floor, otherLights }),
    place(key, drawKey({ lettering, brand: 'brand', label: 'Start workout' })),
    place(coin, drawCoin({ brand: 'brand', radius: coin.radius })),
    place(toggle, drawToggle({ brand: 'brand', isOn: true })),
    place(slider, drawSlider({ lettering, brand: 'brand' })),
    ...swatches,
    `<g class="picker">${drawBall({ radius: 13 })}</g>`,
  ].join('')

  return writePicture({
    width,
    height,
    title:
      'A key, a coin, a switch and a slider all change together when the brand color changes',
    styles: `.brand{fill:${BRANDS.blue}}.picker{transform:translate(${balls.x}px,${balls.y - 8}px)}`,
    movements: movements.join(''),
    shapes: writeMaterials() + lettering.writeShapes(),
    drawing: `<g clip-path="url(#stage)">${drawing}</g>`,
  })
}
