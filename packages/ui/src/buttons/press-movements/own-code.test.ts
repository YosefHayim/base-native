import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { describe, expect, test } from 'vitest'

const movementsFolder = dirname(fileURLToPath(import.meta.url))
const BUTTON_FILE = join(movementsFolder, '..', 'button', 'button.tsx')
const LIQUID_LINE = "import { Liquid } from '../press-movements/liquid/liquid'"

function findSourceFile(from: string, imported: string) {
  const plainPath = join(dirname(from), imported)

  return ['.tsx', '.ts']
    .map(function addEnding(ending) {
      return plainPath + ending
    })
    .find(existsSync)
}

// Every package and every file that comes along with these files.
function listEverythingImported(entries: Map<string, string>) {
  const found = new Set<string>()
  const waiting = [...entries]

  for (const [file, text] of waiting) {
    // Types are left out of a built app, so their imports don't count.
    const { outputText } = ts.transpileModule(text, {
      fileName: file,
      compilerOptions: {
        jsx: ts.JsxEmit.Preserve,
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ESNext,
      },
    })

    for (const { fileName } of ts.preProcessFile(outputText).importedFiles) {
      if (fileName.startsWith('.') == false) {
        found.add(fileName)
        continue
      }

      const sourceFile = findSourceFile(file, fileName)

      if (sourceFile != null && found.has(sourceFile) == false) {
        found.add(sourceFile)
        waiting.push([sourceFile, readFileSync(sourceFile, 'utf8')])
      }
    }
  }

  return [...found]
}

function namesLiquidOrItsDrawing(imported: string) {
  return imported.includes('liquid') || imported == 'react-native-svg'
}

// The app owns button.tsx, so this is its file after it chose Key for itself.
function bringsNoLiquidOnceTheAppChoosesKey() {
  const buttonText = readFileSync(BUTTON_FILE, 'utf8')
  const keyButtonText = buttonText.replace(
    LIQUID_LINE,
    "import { Key } from '../press-movements/key'",
  )

  expect(buttonText).toContain(LIQUID_LINE)

  const imported = listEverythingImported(
    new Map([[BUTTON_FILE, keyButtonText]]),
  )

  expect(imported.filter(namesLiquidOrItsDrawing)).toEqual([])
}

function bringsNoLiquidWithAnyOtherMovement() {
  for (const movement of ['jelly', 'key', 'ink', 'magnet']) {
    const file = join(movementsFolder, `${movement}.tsx`)
    const imported = listEverythingImported(
      new Map([[file, readFileSync(file, 'utf8')]]),
    )

    expect(imported.filter(namesLiquidOrItsDrawing)).toEqual([])
  }
}

function describeWhatAMovementBrings() {
  test(
    'gives an app that chose Key neither Liquid nor react-native-svg',
    bringsNoLiquidOnceTheAppChoosesKey,
  )
  test(
    'gives no movement the code of Liquid',
    bringsNoLiquidWithAnyOtherMovement,
  )
}

describe('the code of a movement', describeWhatAMovementBrings)
