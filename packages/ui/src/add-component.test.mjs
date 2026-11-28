import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

import {
  copyComponentFiles,
  listComponentFiles,
  pickComponentFile,
  readAddArguments,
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
    const copied = copyComponentFiles({
      sourceDirectory,
      name: 'button',
      destinationDirectory,
    })
    const isMissing = copied == null

    expect(isMissing).toBe(false)

    const buttonCopy = readFileSync(
      join(destinationDirectory, 'button.tsx'),
      'utf8',
    )

    expect(buttonCopy).toContain('export function Button')
    expect(copied.written.length).toBeGreaterThan(0)
    expect(copied.skipped).toEqual([])
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

function skipsFilesThatAreAlreadyThere() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'base-native-add-'))

  try {
    copyComponentFiles({
      sourceDirectory,
      name: 'button',
      destinationDirectory,
    })

    const copied = copyComponentFiles({
      sourceDirectory,
      name: 'button',
      destinationDirectory,
    })

    expect(copied.written).toEqual([])
    expect(copied.skipped.length).toBeGreaterThan(0)
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

function overwritesWhenForced() {
  const destinationDirectory = mkdtempSync(join(tmpdir(), 'base-native-add-'))
  const buttonPath = join(destinationDirectory, 'button.tsx')

  try {
    writeFileSync(buttonPath, 'export function Button() {}')

    copyComponentFiles({
      sourceDirectory,
      name: 'button',
      destinationDirectory,
      force: true,
    })

    const buttonCopy = readFileSync(buttonPath, 'utf8')

    expect(buttonCopy).toContain('const looks = StyleSheet.create')
  } finally {
    rmSync(destinationDirectory, { recursive: true })
  }
}

function readsTheForceFlag() {
  expect(readAddArguments(['button', '--force'])).toEqual({
    force: true,
    name: 'button',
    hasBadFlag: false,
  })
}

function readsTheShortCommand() {
  expect(readAddArguments(['button'])).toEqual({
    force: false,
    name: 'button',
    hasBadFlag: false,
  })
}

function rejectsAnUnknownFlag() {
  const parsed = readAddArguments(['--wat', 'button'])

  expect(parsed.hasBadFlag).toBe(true)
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
  test('skips files that are already there', skipsFilesThatAreAlreadyThere)
  test('overwrites when forced', overwritesWhenForced)
})

describe('readAddArguments', function describeReadAddArguments() {
  test('reads the force flag', readsTheForceFlag)
  test('reads the short command', readsTheShortCommand)
  test('rejects an unknown flag', rejectsAnUnknownFlag)
})
