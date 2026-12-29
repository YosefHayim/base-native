import { describe, expect, test } from 'vitest'

import { splitEvenly } from './even-parts.mjs'

const slowFiles = [
  '/site/shared-links.test.mjs',
  '/site/visitor-changes-answer.test.mjs',
  '/site/front-page-forward.test.mjs',
]
const quickFiles = [
  '/site/section-bar.test.mjs',
  '/site/a-new-one.test.mjs',
  '/site/guides.test.mjs',
]

describe('the parts of the page tests', () => {
  test('every file runs in exactly one part, also a new one', () => {
    const allFiles = [...slowFiles, ...quickFiles]
    const parts = splitEvenly(allFiles, 4)

    expect(parts).toHaveLength(4)
    expect(parts.flat().sort()).toEqual(allFiles.sort())
  })

  test('slow files never run in the same part while another part has less work', () => {
    const parts = splitEvenly([...quickFiles, ...slowFiles], 3)

    for (const part of parts) {
      const slowFilesOfPart = part.filter(function isSlow(filePath) {
        return slowFiles.includes(filePath)
      })

      expect(slowFilesOfPart).toHaveLength(1)
    }
  })

  test('every computer finds the same parts, whatever order it reads the files in', () => {
    const allFiles = [...slowFiles, ...quickFiles]

    expect(splitEvenly(allFiles.toReversed(), 3)).toEqual(
      splitEvenly(allFiles, 3),
    )
  })

  test('with more parts than files, the rest stays empty', () => {
    expect(splitEvenly(['/site/guides.test.mjs'], 2)).toEqual([
      ['/site/guides.test.mjs'],
      [],
    ])
  })
})
