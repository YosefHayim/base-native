import { createLettering } from './lettering.mjs'
import { BRANDS, THEMES, writeMovement, writePicture } from './look.mjs'
import { drawButton, drawCard } from './parts.mjs'

const LOOP_SECONDS = 9

const LAYOUTS = {
  wide: {
    width: 1200,
    height: 340,
    steps: [
      { x: 32, y: 32, width: 360 },
      { x: 420, y: 32, width: 360 },
      { x: 808, y: 32, width: 360 },
    ],
  },
  phone: {
    width: 600,
    height: 884,
    steps: [
      { x: 24, y: 24, width: 552 },
      { x: 24, y: 312, width: 552 },
      { x: 24, y: 600, width: 552 },
    ],
  },
}

const STEP_HEIGHT = 260

function writeCaption({ lettering, step, theme, title, line }) {
  const name = lettering.write(title, {
    x: step.x + 24,
    y: step.y + 208,
    size: 22,
    weight: 'bold',
    fill: `fill="${theme.ink}"`,
  })
  const sentence = lettering.write(line, {
    x: step.x + 24,
    y: step.y + 236,
    size: 17,
    fill: `fill="${theme.soft}"`,
  })

  return drawCard({ ...step, height: STEP_HEIGHT, theme }) + name + sentence
}

export function drawOneFile({ themeName, layoutName }) {
  const theme = THEMES[themeName]
  const { width, height, steps } = LAYOUTS[layoutName]
  const [ask, file, app] = steps
  const lettering = createLettering()
  const ink = `fill="${theme.ink}"`
  const soft = `fill="${theme.soft}"`

  const command =
    writeCaption({
      lettering,
      step: ask,
      theme,
      title: 'Ask for a component',
      line: 'One command in your Expo project',
    }) +
    `<g class="key"><rect x="${ask.x + 24}" y="${ask.y + 62}" width="${ask.width - 48}" height="68" rx="14" fill="${theme.track}"/>${lettering.write('npx touchmade add button', { x: ask.x + ask.width / 2, y: ask.y + 103, size: 21, fill: ink, align: 'middle' })}</g>`

  const arriving =
    writeCaption({
      lettering,
      step: file,
      theme,
      title: 'One file arrives',
      line: 'Short enough to read and restyle',
    }) +
    lettering.write('components/ui/', {
      x: file.x + 24,
      y: file.y + 48,
      size: 18,
      fill: soft,
    }) +
    lettering.write('app-design.tsx', {
      x: file.x + 52,
      y: file.y + 84,
      size: 18,
      fill: ink,
    }) +
    `<g class="arrive"><rect x="${file.x + 36}" y="${file.y + 100}" width="${file.width - 60}" height="44" rx="10" fill="${BRANDS.blue}" fill-opacity=".16" stroke="${BRANDS.blue}"/>${lettering.write('button.tsx', { x: file.x + 52, y: file.y + 129, size: 18, weight: 'bold', fill: ink })}</g>`

  const ready =
    writeCaption({
      lettering,
      step: app,
      theme,
      title: 'It is in your app',
      line: 'Change any line, the file is yours',
    }) +
    `<g class="ready">${drawButton({ lettering, x: app.x + 24, y: app.y + 64, width: app.width - 48, height: 64, label: 'Save changes' })}</g>`

  const movements = {
    key: [
      [0, 'transform:translateY(0)'],
      [10, 'transform:translateY(0)'],
      [14, 'transform:translateY(6px)'],
      [20, 'transform:translateY(0)'],
      [100, 'transform:translateY(0)'],
    ],
    arrive: [
      [0, 'transform:translateY(0);opacity:1'],
      [8, 'transform:translateY(0);opacity:1'],
      [14, 'transform:translateY(-40px);opacity:0'],
      [20, 'transform:translateY(-40px);opacity:0'],
      [34, 'transform:translateY(4px);opacity:1'],
      [39, 'transform:translateY(0);opacity:1'],
      [100, 'transform:translateY(0);opacity:1'],
    ],
    ready: [
      [0, 'opacity:1'],
      [8, 'opacity:1'],
      [14, 'opacity:0'],
      [40, 'opacity:0'],
      [50, 'opacity:1'],
      [100, 'opacity:1'],
    ],
  }
  const written = Object.entries(movements).map(function writeOne([
    name,
    stops,
  ]) {
    return writeMovement(name, { seconds: LOOP_SECONDS, stops })
  })

  return writePicture({
    width,
    height,
    title:
      'The command npx touchmade add button brings one file, button.tsx, and the button works in your app',
    styles: `.brand{fill:${BRANDS.blue}}`,
    movements: written.join(''),
    shapes: lettering.writeShapes(),
    drawing: command + arriving + ready,
  })
}
