import { readFileSync } from 'node:fs'

import type gettingStartedWords from '../src/copy/getting-started.json'
import type yourCodeWords from '../src/copy/your-code.json'
import type { DocsGroup } from '../src/docs/shell/docs-groups.ts'
import type { ComponentPageWords } from './component-list.ts'

// A point of a list, under whichever names its page gives its two halves.
interface Point {
  name?: string
  title?: string
  question?: string
  text?: string
  line?: string
  answer?: string
  points?: Words[]
}

type Words = string | Point | Words[]

function readCopy(fileName: string) {
  const file = new URL(`../src/copy/${fileName}`, import.meta.url)

  return JSON.parse(readFileSync(file, 'utf8'))
}

function listComponents(componentGroups: DocsGroup[]) {
  return componentGroups.flatMap(function listGroup(group) {
    return group.links.map(function describeComponent(link) {
      const name = link.href.replace('/components/', '')
      const { description, installCommand }: ComponentPageWords = readCopy(
        `${name}.json`,
      )

      return {
        name,
        title: link.label,
        group: group.title,
        description,
        installCommand,
      }
    })
  })
}

// Every point becomes one line, such as "The last day: All of day 14 counts."
function writeLines(words: Words): string[] {
  if (typeof words == 'string') {
    return [words]
  }

  if (Array.isArray(words)) {
    return words.flatMap(writeLines)
  }

  const title = words.name ?? words.title ?? words.question
  const text = words.text ?? words.line ?? words.answer
  const points = words.points ?? []

  return [`${title}: ${text}`, ...writeLines(points)]
}

function readGettingStartedPage() {
  const start: typeof gettingStartedWords = readCopy('getting-started.json')

  return {
    address: '/getting-started',
    title: start.title,
    lines: writeLines([
      start.description,
      start.needsLine,
      start.addLine,
      start.useLine,
      start.phoneLines,
      start.ownLine,
      start.monorepoLines,
    ]),
  }
}

function readYourCodePage() {
  const yourCode: typeof yourCodeWords = readCopy('your-code.json')

  return {
    address: '/your-code',
    title: yourCode.title,
    lines: writeLines([
      yourCode.lead,
      yourCode.change.line,
      yourCode.update.lines,
    ]),
  }
}

// Everything the assistant may talk about. Prices, rights and privacy are not
// here: for those the server only shows the way to the page.
export function writeAssistantFacts(componentGroups: DocsGroup[]) {
  return {
    components: listComponents(componentGroups),
    pages: [readGettingStartedPage(), readYourCodePage()],
  }
}
