import { readdirSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { describe, expect, test } from 'vitest'

import {
  type IconName,
  listIconNames,
  readIconDefinition,
} from './icon-registry'
import type { IconShape, StraightShape } from './icon-shapes'

// The files in "single" are written from the drawings. After a change of a
// drawing, write them again: pnpm exec vitest run single-icons -u

function isStraightShape(shape: IconShape): shape is StraightShape {
  return 'lines' in shape
}

function writeShape(shape: IconShape) {
  switch (shape.kind) {
    case 'path':
      if (isStraightShape(shape)) {
        const writtenLines = shape.lines.map(function writeCorners(corners) {
          const points = corners.map(function writePoint([x, y]) {
            return `[${x}, ${y}]`
          })

          return `[${points.join(', ')}]`
        })

        return `straightLines(${writtenLines.join(', ')})`
      }

      return `line('${shape.d}')`

    case 'box':
      return `box({ x: ${shape.x}, y: ${shape.y}, width: ${shape.width}, height: ${shape.height}, corner: ${shape.corner} })`

    case 'circle':
      if (shape.isFilled) {
        return `filledCircle(${shape.cx}, ${shape.cy}, ${shape.r})`
      }

      return `circle(${shape.cx}, ${shape.cy}, ${shape.r})`

    case 'dot':
      return `dot(${shape.cx}, ${shape.cy})`
  }
}

function readShapeHelper(shape: IconShape) {
  const [helper] = writeShape(shape).split('(')

  return helper
}

// "arrow-down" becomes "arrowDown".
function writeCamelName(name: string) {
  const [firstWord, ...otherWords] = name.split('-')
  const capitalizedWords = otherWords.map(function capitalize(word) {
    return `${word.charAt(0).toUpperCase()}${word.slice(1)}`
  })

  return [firstWord, ...capitalizedWords].join('')
}

function writeIconFile(name: IconName) {
  const { shapes, turnsInRightToLeft } = readIconDefinition(name)
  const camelName = writeCamelName(name)
  const componentName = `${camelName.charAt(0).toUpperCase()}${camelName.slice(1)}Icon`
  const helpers = [...new Set(shapes.map(readShapeHelper))].sort()
  const writtenShapes = shapes.map(function writeLine(shape) {
    return `  ${writeShape(shape)},`
  })
  const props = ['{...props}', `shapes={${camelName}Shapes}`]

  if (turnsInRightToLeft) {
    props.push('turnsInRightToLeft={true}')
  }

  const hasStraightLinesOnly = shapes.every(isStraightShape)
  let drawer = 'DrawnIcon'
  let drawerFile = '../drawn-icon'

  if (hasStraightLinesOnly) {
    drawer = 'LineIcon'
    drawerFile = '../line-icon'
  }

  return [
    '// Written from the drawings by single-icons.test.ts. Do not change it here.',
    `import { type DrawnIconProps, ${helpers.join(', ')} } from '../icon-shapes'`,
    `import { ${drawer} } from '${drawerFile}'`,
    '',
    `export const ${camelName}Shapes = [`,
    ...writtenShapes,
    ']',
    '',
    `export function ${componentName}(props: DrawnIconProps) {`,
    `  return <${drawer} ${props.join(' ')} />`,
    '}',
    '',
  ].join('\n')
}

async function hasTheSameDrawingInEveryFile() {
  for (const name of listIconNames()) {
    const content = writeIconFile(name)

    await expect(content).toMatchFileSnapshot(`./single/${name}-glyph.tsx`)
  }
}

function hasNoFileWithoutAnIcon() {
  const folder = fileURLToPath(new URL('./single', import.meta.url))
  const fileNames = readdirSync(folder).sort()
  const expectedFileNames = listIconNames()
    .map(function addEnding(name) {
      return `${name}-glyph.tsx`
    })
    .sort()

  expect(fileNames).toEqual(expectedFileNames)
}

describe('single icons', function describeSingleIcons() {
  test('each file draws what the name draws', hasTheSameDrawingInEveryFile)
  test('there is one file for each name', hasNoFileWithoutAnIcon)
})
