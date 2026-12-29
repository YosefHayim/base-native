import { expect, test } from 'vitest'

import { cataloguePlaygrounds } from '@/docs/catalogue/catalogue-playgrounds'
import { listPanelSettings } from '@/docs/playground-section/drawing'
import { packValues, unpackValues } from './sent-values'

const playgrounds = Object.values(cataloguePlaygrounds)

test('a drawing reaches the phone on the stage by its name', function sendsDrawingsByName() {
  let sentDrawings = 0

  for (const playground of playgrounds) {
    if (playground == null) {
      continue
    }

    for (const { id, kind } of listPanelSettings(playground)) {
      if (kind?.type != 'examples') {
        continue
      }

      for (const example of Object.values(kind.examples)) {
        const sent = packValues(playground, { [id]: example })

        // Only plain words may cross from one window to another.
        expect(JSON.parse(JSON.stringify(sent))).toEqual(sent)
        expect(unpackValues(playground, sent)[id]).toBe(example)
        sentDrawings += 1
      }
    }
  }

  expect(sentDrawings).toBeGreaterThan(0)
})

test('a chosen day arrives as the same day', function sendsDays() {
  const day = new Date(2027, 2, 10)
  const sent = packValues(null, { value: day, isOpen: true })

  expect(unpackValues(null, sent)).toStrictEqual({ value: day, isOpen: true })
})
