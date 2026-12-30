import { readFileSync } from 'node:fs'

function readCopy(fileName) {
  const file = new URL(`../src/copy/${fileName}`, import.meta.url)

  return JSON.parse(readFileSync(file, 'utf8'))
}

function listComponents(componentGroups) {
  return componentGroups.flatMap(function listGroup(group) {
    return group.links.map(function describeComponent(link) {
      const name = link.href.replace('/components/', '')
      const { description, installCommand } = readCopy(`${name}.json`)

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
function writeLines(words) {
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
  const start = readCopy('getting-started.json')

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
  const yourCode = readCopy('your-code.json')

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
export function writeAssistantFacts(componentGroups) {
  return {
    components: listComponents(componentGroups),
    pages: [readGettingStartedPage(), readYourCodePage()],
  }
}
