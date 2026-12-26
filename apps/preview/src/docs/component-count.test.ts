import ts from 'typescript'
import { expect, test } from 'vitest'

import { writeWithComponentCount } from './catalogue'

const pagesFolder = 'src/app/(docs)/components'

test('the site says how many components have a page of their own', function countsRealPages() {
  const componentPages = ts.sys
    .readDirectory(pagesFolder)
    .filter(function isComponentPage(filePath) {
      return filePath.endsWith('/index.tsx') == false
    })

  const sentence = writeWithComponentCount('{count} components')

  expect(sentence).toBe(`${componentPages.length} components`)
})
