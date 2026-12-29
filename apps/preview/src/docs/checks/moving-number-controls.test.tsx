import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'

import { cataloguePlaygrounds } from '@/docs/catalogue/catalogue-playgrounds'
import {
  drawWithSettings,
  listAllSettings,
} from '@/docs/playground-section/drawing'
import {
  type Playground,
  readControlName,
} from '@/docs/playground-section/playground'
import { createSettingId } from '@/docs/playground-section/settings'

// The moving pieces beside the text, which only an effect draws.
const MOVING_PIECES = '<div dir="ltr" aria-hidden="true"'

// The seconds of an undo button are there only while it counts.
const showsItsNumber: Readonly<Record<string, string>> = {
  UndoButton: 'counting',
}

const controlsWithMovingNumbers = listControlsWithMovingNumbers()

function listControlsWithMovingNumbers() {
  const found: [controlName: string, playground: Playground][] = []

  for (const playground of Object.values(cataloguePlaygrounds)) {
    if (playground == null) {
      continue
    }

    const hasNumberEffect = listAllSettings(playground).some(
      function isNumberEffect(setting) {
        return setting.name == 'numberEffect'
      },
    )

    const controlName = readControlName(playground)

    // A countdown shows dashes until the phone's clock is there.
    if (hasNumberEffect && controlName != 'Countdown') {
      found.push([controlName, playground])
    }
  }

  return found
}

function countMovingNumbers(playground: Playground, numberEffect: string) {
  const controlName = readControlName(playground)
  const effectId = createSettingId(controlName, 'numberEffect')
  const settings: Record<string, unknown> = { [effectId]: numberEffect }
  const numberSetting = showsItsNumber[controlName]

  if (numberSetting != null) {
    settings[createSettingId(controlName, numberSetting)] = true
  }

  const drawing = drawWithSettings(playground, settings)
  const page = renderToStaticMarkup(drawing)

  return page.split(MOVING_PIECES).length - 1
}

function movesOnlyWithAnEffect(_controlName: string, playground: Playground) {
  expect(countMovingNumbers(playground, 'none')).toBe(0)
  expect(countMovingNumbers(playground, 'slide')).toBeGreaterThan(0)
}

test.each(controlsWithMovingNumbers)(
  '%s moves its number only when it gets an effect',
  movesOnlyWithAnEffect,
)
