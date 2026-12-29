import { readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  listComponentFiles,
  pickComponentFile,
} from '../../../packages/ui/src/component-files.mjs'

export const ADD_COMMAND = 'npx touchmade add '
const BYTES_IN_A_KILOBYTE = 1024

const kitFolder = fileURLToPath(
  new URL('../../../packages/ui/src', import.meta.url),
)
const kit = JSON.parse(
  readFileSync(new URL('../../../packages/ui/package.json', import.meta.url)),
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
    const words = JSON.parse(readFileSync(file, 'utf8'))

    return Object.entries(words).filter(isInstallCommand).map(readCommand)
  })

  return [...new Set(commands)].sort()
}

function isInstallCommand([wordName, words]) {
  return (
    wordName.toLowerCase().endsWith('installcommand') &&
    typeof words == 'string' &&
    words.startsWith(ADD_COMMAND)
  )
}

function readCommand([, command]) {
  return command
}

function listAddedNames(command) {
  return command.split('\n').map(function readName(line) {
    return line.replace(ADD_COMMAND, '').trim()
  })
}

// Where the last component of the command lies, such as "buttons/button.tsx".
function findSourceFile(command) {
  const name = listAddedNames(command).at(-1)

  return relative(kitFolder, pickComponentFile(name, kitFolder))
}

// The files that "touchmade add" writes. Some pages install two components.
export function listCopiedFiles(command) {
  const copiedFiles = listAddedNames(command).flatMap(function listFiles(name) {
    const files = listComponentFiles(kitFolder, name)

    if (files == null) {
      throw new Error(`The kit has no component called ${name}.`)
    }

    return files
  })

  return [...new Set(copiedFiles)]
}

function describeCommand(command) {
  const files = listCopiedFiles(command)
  let bytes = 0

  for (const file of files) {
    bytes += statSync(file).size
  }

  const needsSvg = files.some(function drawsWithSvg(file) {
    return readFileSync(file, 'utf8').includes("from 'react-native-svg'")
  })

  return {
    files: files.length,
    kilobytes: Math.round(bytes / BYTES_IN_A_KILOBYTE),
    needsSvg,
    sourceFile: findSourceFile(command),
  }
}

export function writeComponentFacts() {
  const commands = listAddCommands().map(function describe(command) {
    return [command, describeCommand(command)]
  })

  const switchFiles = listCopiedFiles(`${ADD_COMMAND}switch`)

  const facts = {
    kitVersion: kit.version,
    byInstallCommand: Object.fromEntries(commands),
    // The front page shows them by name.
    switchFiles: switchFiles.map(function readFileName(file) {
      return basename(file)
    }),
  }

  return `${JSON.stringify(facts, null, 2)}\n`
}
