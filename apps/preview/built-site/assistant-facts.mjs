import { readFileSync } from 'node:fs'

import { writeFacts } from '../src/legal/facts.ts'

function readCopy(fileName) {
  const file = new URL(`../src/${fileName}`, import.meta.url)

  return JSON.parse(readFileSync(file, 'utf8'))
}

const en = readCopy('en.json')

// Some or all words of these four stand in the shared file, not in their own.
const componentsInSharedWords = {
  button: {
    description: en.buttonDescription,
    installCommand: en.buttonInstallCommand,
  },
  dialog: {
    description: readCopy('copy/dialog.json').description,
    installCommand: en.dialogInstallCommand,
  },
  switch: {
    description: en.switchDescription,
    installCommand: en.switchInstallCommand,
  },
  'text-field': {
    description: en.textFieldDescription,
    installCommand: en.textFieldInstallCommand,
  },
}

function readComponentWords(name) {
  const sharedWords = componentsInSharedWords[name]

  if (sharedWords != null) {
    return sharedWords
  }

  return readCopy(`copy/${name}.json`)
}

function listComponents(componentGroups) {
  return componentGroups.flatMap(function listGroup(group) {
    return group.links.map(function describeComponent(link) {
      const name = link.href.replace('/components/', '')
      const { description, installCommand } = readComponentWords(name)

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

function readPricingPage(screenCount) {
  const pricing = readCopy('copy/pricing.json')

  const lines = writeLines([
    pricing.description,
    pricing.claimLine,
    pricing.claimPrice,
    `${pricing.buy.title}, ${pricing.buy.once}`,
    pricing.buy.later,
    pricing.buy.currency,
    pricing.buy.lines,
    pricing.questions,
    pricing.waitingList.listLine,
  ])

  return {
    address: '/pricing',
    title: pricing.title,
    lines: lines.map(function fillCount(line) {
      return line.replaceAll('{count}', `${screenCount}`)
    }),
  }
}

function readLicensePage() {
  const license = readCopy('copy/license.json')

  const uses = license.uses.rows.map(function writeUse({ use, withBooking }) {
    if (withBooking) {
      return `${use}: allowed with the free components, and with Booking`
    }

    return `${use}: allowed with the free components, not allowed with Booking`
  })

  return {
    address: '/license',
    title: license.title,
    lines: [
      license.description,
      license.uses.line,
      ...uses,
      ...writeLines([license.components, license.booking, license.seller]),
    ],
  }
}

function readRefundsPage() {
  const refunds = readCopy('copy/refunds.json')

  return {
    address: '/refunds',
    title: refunds.title,
    lines: writeLines([
      refunds.description,
      refunds.steps,
      refunds.days,
      refunds.later,
      refunds.law,
    ]),
  }
}

function readTermsPage() {
  const terms = readCopy('copy/terms.json')

  return {
    address: '/terms',
    title: terms.title,
    lines: writeLines([
      terms.description,
      terms.seller,
      terms.website,
      terms.buying,
      terms.problems,
      terms.law,
      terms.changes,
    ]),
  }
}

function readPrivacyPage() {
  const privacy = readCopy('copy/privacy.json')

  return {
    address: '/privacy',
    title: privacy.title,
    lines: writeLines([privacy.assistant, privacy.waitingList]),
  }
}

function readGettingStartedPage() {
  const start = readCopy('copy/getting-started.json')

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
  const yourCode = readCopy('copy/your-code.json')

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

// Everything the assistant may talk about. The server reads it from the website
// and holds every answer against it.
export function writeAssistantFacts({ componentGroups, screenCount }) {
  const pages = [
    readPricingPage(screenCount),
    readLicensePage(),
    readRefundsPage(),
    readTermsPage(),
    readPrivacyPage(),
    readGettingStartedPage(),
    readYourCodePage(),
  ]

  return {
    components: listComponents(componentGroups),
    pages: pages.map(function fillFacts(page) {
      return { ...page, lines: page.lines.map(writeFacts) }
    }),
  }
}
