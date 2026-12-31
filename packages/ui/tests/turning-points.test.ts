// What a part turns or grows around is its "transformOrigin". React Native before
// Expo 58 can't read decimals in it when it is a text: "50% 16.7%" becomes 50% and
// 7%, and a head flew off its neck. In a list, ['50%', '16.7%', 0], they are right.
import ts from 'typescript'
import { expect, test } from 'vitest'

import { type KitFile, kitFiles } from './kit-files.ts'

const SIDES = ['left', 'right', 'top', 'bottom', 'center']
const UNITS = ['px', '%']

// Stands for a value that is only known in the app: it can have decimals.
const CALCULATED_VALUE = '1.5'

function isDistance(word: string) {
  return UNITS.some(function endsWithUnit(unit) {
    const amount = word.slice(0, -unit.length)

    return (
      word.endsWith(unit) && amount != '' && Number.isFinite(Number(amount))
    )
  })
}

function isPlace(word: string) {
  return SIDES.includes(word) || isDistance(word)
}

function isDistanceWithDecimals(word: string) {
  return isDistance(word) && word.includes('.')
}

// "`${left}px 20px`" is "1.5px 20px" here.
function readText(node: ts.Node) {
  if (ts.isStringLiteralLike(node)) {
    return node.text
  }

  if (ts.isTemplateExpression(node) == false) {
    return null
  }

  const laterParts = node.templateSpans.map(function readPart({ literal }) {
    return CALCULATED_VALUE + literal.text
  })

  return node.head.text + laterParts.join('')
}

function isValueOfTransformOrigin(node: ts.Node) {
  return (
    ts.isPropertyAssignment(node.parent) &&
    node.parent.name.getText() == 'transformOrigin'
  )
}

// Two places in one text are always something to turn around, also in a function
// or a variable far away from the style. One place alone can be a width.
function isMisreadText(node: ts.Node) {
  const text = readText(node)

  if (text == null) {
    return false
  }

  const words = text.split(' ')
  const isTurningPoint = words.length > 1 || isValueOfTransformOrigin(node)

  return (
    isTurningPoint && words.every(isPlace) && words.some(isDistanceWithDecimals)
  )
}

function hasMisreadText(node: ts.Node): boolean {
  return isMisreadText(node) || ts.forEachChild(node, hasMisreadText) == true
}

function turnsAroundWrongPoint({ path, source }: KitFile) {
  const hasUnit = UNITS.some(function isWritten(unit) {
    return source.includes(unit)
  })

  // Reading a file takes time, and most files have no unit at all.
  if (hasUnit == false) {
    return false
  }

  const file = ts.createSourceFile(
    path,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )

  return hasMisreadText(file)
}

test('a part turns around the right point before Expo 58 too, also with decimals', function turnsRight() {
  const wrongFiles = kitFiles
    .filter(turnsAroundWrongPoint)
    .map(function toPath({ path }) {
      return path
    })

  // Only a browser gets the style of this one, and it needs a text.
  expect(wrongFiles).toEqual(['theme/theme-scene/looks.ts'])
}, 60_000)
