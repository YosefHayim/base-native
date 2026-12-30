import { readFileSync } from 'node:fs'

import { siteUrl } from '../src/docs/shell/docs-urls.ts'
import { writeCode } from './written-code.mjs'

const yourCodeFile = new URL('../src/copy/your-code.json', import.meta.url)
const { change, update } = JSON.parse(readFileSync(yourCodeFile, 'utf8'))

const LIST_GAP = /^(- .*)\n\n(?=- )/gm
const COMMAND_START = /^(npx|npm|pnpm|cd) /
const SAMPLE_SIGN = /[<{]/

// The page keeps the number of a step apart from its title with two spaces.
const STEP_NUMBER = /^(\d+)\s+/

// Runs in the browser, on the page of one guide. A guide without a title is
// another page.
export function readGuide() {
  const guide = document.querySelector('[data-testid="guide"]')

  if (guide == null) {
    return null
  }

  // Things to press and try. Their words mean nothing without them.
  const scene =
    '[data-testid="guide-scene"], [role="radiogroup"], [role="button"], button, [aria-hidden="true"]'
  const choices = '[data-testid="guide-choices"]'

  function readPieces(element) {
    return [...element.childNodes].map(function readPiece(piece) {
      return {
        words: piece.textContent,
        isCode: piece.dataset?.testid == 'guide-name',
      }
    })
  }

  const elements = guide.querySelectorAll(
    `#guide-sections [dir="auto"], #guide-sections ${choices}`,
  )

  const blocks = [...elements]
    .filter(function standsAlone(element) {
      const outerText = element.parentElement.closest(
        `[dir="auto"], ${choices}`,
      )
      const link = element.closest('a')

      return (
        outerText == null && (link != null || element.closest(scene) == null)
      )
    })
    .map(function readBlock(element) {
      return {
        kind: element.dataset.testid ?? '',
        choicesName: element.id,
        isTitle: element.tagName == 'H2',
        address: element.closest('a')?.getAttribute('href') ?? '',
        pieces: readPieces(element),
        words: element.textContent,
      }
    })

  return {
    title: guide.querySelector('#guide-title').textContent,
    lead: guide.querySelector('#guide-lead').textContent,
    blocks,
  }
}

function pickLanguage(sample) {
  if (COMMAND_START.test(sample)) {
    return 'sh'
  }

  if (SAMPLE_SIGN.test(sample)) {
    return 'tsx'
  }

  return ''
}

function writePieces(pieces) {
  return pieces
    .map(function writePiece({ words, isCode }) {
      if (isCode) {
        return `\`${words}\``
      }

      return words
    })
    .join('')
}

// The page shows one choice at a time. The text has no buttons, so it holds all
// of them.
const choiceTexts = {
  'change-places': Object.values(change.ways).map(function writeWay(way) {
    return [
      `### ${way.label}`,
      way.line,
      `${way.file}:`,
      writeCode(way.code, 'tsx'),
    ].join('\n\n')
  }),
  'update-cases': Object.values(update.cases).map(function writeCase(fileCase) {
    return [
      `### ${fileCase.label}`,
      fileCase.line,
      writeCode(writeOutput(fileCase), ''),
    ].join('\n\n')
  }),
}

function writeOutput({ output, removedLine, addedLine, restOfOutput }) {
  if (removedLine == null) {
    return output
  }

  const changedLines = [removedLine, addedLine].map(function writeLine(line) {
    return `${line.start}${line.changedWord}${line.end}`
  })

  return [output, ...changedLines, restOfOutput].join('\n')
}

function writeBlock({ kind, choicesName, isTitle, address, pieces, words }) {
  if (isTitle) {
    return `## ${words.replace(STEP_NUMBER, '$1. ')}`
  }

  if (address != '') {
    return `[${words}](${new URL(address, siteUrl)})`
  }

  switch (kind) {
    case 'code':
      return writeCode(words, pickLanguage(words))

    case 'guide-output':
      return writeCode(words, '')

    case 'guide-file':
      return `${words}:`

    case 'guide-item':
      return `- ${writePieces(pieces)}`

    case 'guide-fact':
      return `**${words}**`

    case 'guide-choices':
      return choiceTexts[choicesName].join('\n\n')

    default:
      return writePieces(pieces)
  }
}

export function writeGuideText({ title, lead, blocks }, address) {
  const paragraphs = [
    `# ${title}`,
    `> ${lead}`,
    `The page: ${siteUrl}${address}`,
    ...blocks.map(writeBlock),
  ]

  // The lines of one list belong together.
  const text = paragraphs.join('\n\n').replaceAll(LIST_GAP, '$1\n')

  return `${text}\n`
}
