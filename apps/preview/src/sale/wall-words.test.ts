import { expect, test } from 'vitest'

import { composeWall, readGlyphs, tidyName, type Wall } from './wall-words'

function readRows(wall: Wall) {
  const rows: string[] = []

  for (const row of Array(wall.rows).keys()) {
    const start = row * wall.columns
    const dots = wall.lit.slice(start, start + wall.columns).map(drawDot)

    rows.push(dots.join(''))
  }

  return rows
}

function drawDot(isLit: boolean) {
  if (isLit) {
    return '#'
  }

  return '.'
}

function writeWall(name: string) {
  return readRows(composeWall({ name, columns: 60, rows: 21 }))
}

test('a typed name appears under the thank you', function spellsName() {
  const thankedRows = writeWall('Dana').join('\n')

  expect(thankedRows).not.toBe(writeWall('').join('\n'))
  expect(composeWall({ name: 'Dana', columns: 60, rows: 21 }).columns).toBe(60)
})

test('a name with a letter that has no drawing leaves only the thank you', function keepsThanks() {
  expect(writeWall('李')).toEqual(writeWall(''))
})

test('accents, Hebrew and digits can all be drawn', function drawsScripts() {
  expect(readGlyphs('Zoë Çelik 7')).toHaveLength(11)
  expect(readGlyphs('Żółkiewska Łęcka')).toHaveLength(16)
  expect(readGlyphs('דנה')).toHaveLength(3)
  expect(writeWall('é')).not.toEqual(writeWall('e'))
})

test('Hebrew is laid from right to left', function readsRightToLeft() {
  const wall = composeWall({ name: 'דו', columns: 13, rows: 0 })
  const nameRows = readRows(wall).join('\n')

  // The top stroke of the second letter stands left of the first letter's.
  expect(nameRows).toContain('##.#####')
})

test.each(['ויו', 'דוד', 'IIi', '1.1'])(
  'the letters of %s stand one switch apart, however narrow',
  function spacesEvenly(name) {
    const wall = composeWall({ name, columns: 60, rows: 21 })
    const nameRows = readRows(wall).slice(10)
    const litColumns = [...Array(wall.columns).keys()].filter(
      function isLit(column) {
        return nameRows.some(function hasDot(row) {
          return row[column] == '#'
        })
      },
    )
    const widestStep = Math.max(
      ...litColumns.slice(1).map(function measureStep(column, place) {
        return column - (litColumns[place] ?? 0)
      }),
    )

    // A step of two columns leaves exactly one dark column.
    expect(widestStep).toBe(2)
  },
)

test('a long name gets smaller switches instead of being cut', function fitsLongNames() {
  const wall = composeWall({
    name: 'Bartholomewmaximilian',
    columns: 31,
    rows: 21,
  })

  expect(wall.columns).toBeGreaterThan(31)
  expect(wall.lit).toHaveLength(wall.columns * wall.rows)
})

test('a double name breaks after its hyphen, so its letters stay large', function breaksAtHyphen() {
  const wall = composeWall({
    name: 'Maximiliana-Alexandrina',
    columns: 33,
    rows: 21,
  })

  expect(wall.columns).toBeLessThan(90)
})

test('a name is kept short and without extra spaces', function tidies() {
  expect(tidyName('  Dana   Levi  ')).toBe('Dana Levi')
  expect(tidyName('a'.repeat(40))).toHaveLength(24)
})
