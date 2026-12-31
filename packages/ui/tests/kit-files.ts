// Every code file that an app can get, with its text, for the rules that hold for
// the whole kit. The folder of a file plays no part in them. The start of a whole
// app in src/kit is no component: its pieces only show the ones of the kit.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'

import { writeWholeFileName } from '../command/component-files.ts'

export interface KitFile {
  // With the name of its component: "copy-button/parts.tsx" is
  // "copy-button-parts.tsx" here, because many components have a parts.tsx.
  fileName: string
  path: string
  source: string
}

export const kitFolder = fileURLToPath(new URL('../src/', import.meta.url))

// A rule that reads no files is always kept, so too few of them is a mistake.
const FEWEST_FILES_OF_THE_KIT = 1_000

function readKitFiles() {
  const files = readdirSync(kitFolder, { recursive: true, encoding: 'utf8' })
    .filter(function isShippedCode(path) {
      const isCode = path.endsWith('.ts') || path.endsWith('.tsx')

      // A .d.ts file holds only types, and nothing of it runs in an app.
      return (
        isCode &&
        path.endsWith('.d.ts') == false &&
        path.includes('.test.') == false &&
        path.startsWith('kit/') == false
      )
    })
    .map(function readFile(path) {
      const filePath = join(kitFolder, path)

      return {
        fileName: writeWholeFileName(filePath),
        path,
        source: readFileSync(filePath, 'utf8'),
      }
    })

  if (files.length < FEWEST_FILES_OF_THE_KIT) {
    throw new Error(`Only ${files.length} files found in ${kitFolder}.`)
  }

  return files.toSorted(function sortByName(first, second) {
    if (first.fileName < second.fileName) {
      return -1
    }

    return 1
  })
}

export const kitFiles = readKitFiles()

// Such a file says which words the app can translate.
export function declaresWords({ source }: KitFile) {
  return source.includes('\n  interface WordsOfControls {\n')
}
