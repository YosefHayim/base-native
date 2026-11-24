import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

import {
  copyComponentFiles,
  listComponentFiles,
  pickComponentFile,
} from './add-component.mjs'

const sourceDirectory = fileURLToPath(new URL('.', import.meta.url))

function rejectsAPath() {
  const picked = pickComponentFile('../theme', sourceDirectory)

  expect(picked).toBeNull()
}

function rejectsAnUnknownName() {
  const picked = pickComponentFile('not-a-real-control', sourceDirectory)

  expect(picked).toBeNull()
}

function findsTheButtonFile() {
  const picked = pickComponentFile('button', sourceDirectory)

  expect(picked).toContain('button.tsx')
}

function listsTheButtonAndItsLocalImports() {
  const files = listComponentFiles(sourceDirectory, 'button')
  const isMissing = files == null

  expect(isMissing).toBe(false)

  if (isMissing) {
    return
  }

  function pickName(filePath) {
    const parts = filePath.split('/')

    return parts.at(-1)
  }

  const names = files.map(pickName)

  expect(names).toContain('button.tsx')
  expect(names).toContain('theme.ts')
  expect(names).toContain('entrance.tsx')
}

function copiesTheButtonIntoTheDestination() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'base-native-add-'))

  try {
    const written = copyComponentFiles({
      sourceDirectory,
      name: 'button',
      destinationDirectory,
    })
    const isMissing = written == null

    expect(isMissing).toBe(false)

    const buttonCopy = readFileSync(
      join(destinationDirectory, 'button.tsx'),
      'utf8',
    )

    expect(buttonCopy).toContain('export function Button')
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

describe('pickComponentFile', function describePickComponentFile() {
  test('rejects a path', rejectsAPath)
  test('rejects an unknown name', rejectsAnUnknownName)
  test('finds the button file', findsTheButtonFile)
})

describe('listComponentFiles', function describeListComponentFiles() {
  test(
    'lists the button and its local imports',
    listsTheButtonAndItsLocalImports,
  )
})

describe('copyComponentFiles', function describeCopyComponentFiles() {
  test(
    'copies the button into the destination',
    copiesTheButtonIntoTheDestination,
  )
})
