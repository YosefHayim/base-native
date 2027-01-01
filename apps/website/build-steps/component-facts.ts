import { Buffer } from 'node:buffer'
import { readdirSync, readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { planOneFileEach } from '../../../packages/ui/command/component-copies.ts'
import {
  needsSvg,
  pickComponentFile,
} from '../../../packages/ui/command/component-files.ts'
import type kitPackage from '../../../packages/ui/package.json'

export const ADD_COMMAND = 'npx touchmade add '
const BYTES_IN_A_KILOBYTE = 1024
// A folder that doesn't exist, as in an app without components.
const EMPTY_APP = 'app-without-components'

const kitFolder = fileURLToPath(
  new URL('../../../packages/ui/src', import.meta.url),
)
const kit: typeof kitPackage = JSON.parse(
  readFileSync(
    new URL('../../../packages/ui/package.json', import.meta.url),
    'utf8',
  ),
)
const wordsFolder = new URL('../src/copy/', import.meta.url)

export const factsFile = fileURLToPath(
  new URL('../src/docs/catalogue/component-facts.json', import.meta.url),
)

// Every command that a page of the website tells people to run.
export function listAddCommands() {
  const copyFiles = readdirSync(wordsFolder).filter(
    function holdsWords(fileName) {
      return fileName.endsWith('.json')
    },
  )

  const files = [
    new URL('../src/en.json', import.meta.url),
    ...copyFiles.map(function addFolder(fileName) {
      return new URL(fileName, wordsFolder)
    }),
  ]

  const commands = files.flatMap(function readCommands(file) {
    const words: Record<string, unknown> = JSON.parse(
      readFileSync(file, 'utf8'),
    )

    return Object.entries(words).filter(isInstallCommand).map(readCommand)
  })

  return [...new Set(commands)].sort()
}

function isInstallCommand(entry: [string, unknown]): entry is [string, string] {
  const [wordName, words] = entry

  return (
    wordName.toLowerCase().endsWith('installcommand') &&
    typeof words == 'string' &&
    words.startsWith(ADD_COMMAND)
  )
}

function readCommand([, command]: [string, string]) {
  return command
}

function listAddedNames(command: string) {
  return command.split('\n').map(function readName(line) {
    return line.replace(ADD_COMMAND, '').trim()
  })
}

// Where the last component of the command lies, such as
// "buttons/button/button.tsx".
function findSourceFile(command: string) {
  const name = listAddedNames(command).at(-1) ?? ''
  const file = pickComponentFile(name, kitFolder)

  if (file == null) {
    throw new Error(`The kit has no component called ${name}.`)
  }

  return relative(kitFolder, file)
}

// The files that "touchmade add" writes: one for each name. Some pages install
// two components.
export function listCopiedFiles(command: string) {
  return listAddedNames(command).map(function findFile(name) {
    const file = pickComponentFile(name, kitFolder)

    if (file == null) {
      throw new Error(`The kit has no component called ${name}.`)
    }

    return file
  })
}

function describeCommand(command: string) {
  const copies = planOneFileEach({
    names: listAddedNames(command),
    sourceDirectory: kitFolder,
    destinationDirectory: EMPTY_APP,
  })
  let bytes = 0

  for (const copy of copies) {
    bytes += Buffer.byteLength(copy.content)
  }

  return {
    files: copies.length,
    kilobytes: Math.ceil(bytes / BYTES_IN_A_KILOBYTE),
    // Also when only a part of it draws with it.
    needsSvg: listAddedNames(command).some(function drawsWithSvg(name) {
      return needsSvg(kitFolder, name)
    }),
    sourceFile: findSourceFile(command),
  }
}

export function writeComponentFacts() {
  const commands = listAddCommands().map(function describe(command) {
    return [command, describeCommand(command)]
  })

  const facts = {
    kitVersion: kit.version,
    byInstallCommand: Object.fromEntries(commands),
  }

  return `${JSON.stringify(facts, null, 2)}\n`
}
