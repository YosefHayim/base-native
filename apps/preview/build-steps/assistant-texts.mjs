import { readFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'

import { githubUrl, siteUrl } from '../src/docs/shell/docs-urls.ts'
import { listPagesForSearch } from './built-pages.mjs'
import { readGuide, writeGuideText } from './guide-texts.mjs'
import { builtFolder } from './open-built-site.mjs'
import { loadOnlyThePage } from './read-pages.mjs'
import { writeCode } from './written-code.mjs'

// So many pages are read at the same time.
const PAGE_COUNT = 4

function readCopy(fileName) {
  const file = new URL(`../src/${fileName}`, import.meta.url)

  return JSON.parse(readFileSync(file, 'utf8'))
}

const en = readCopy('en.json')
const home = readCopy('copy/home.json')
const copy = readCopy('copy/getting-started.json')
const withAi = readCopy('copy/with-ai.json')

// Runs in the browser, on the page that shows all components.
function readGroups() {
  const titles = [...document.querySelectorAll('h2')]

  return titles.map(function readGroup(title) {
    const group = title.parentElement.parentElement
    const links = [...group.querySelectorAll('a[href*="/components/"]')]

    return {
      title: title.textContent,
      line: title.nextElementSibling.textContent,
      components: links.map(function readLink(link) {
        return { fileName: link.getAttribute('href').split('/').at(-1) }
      }),
    }
  })
}

// Runs in the browser, on the page of one component.
function readComponent() {
  function readAll(selector) {
    const found = [...document.querySelectorAll(selector)]

    return found.map(function readText(element) {
      return element.textContent
    })
  }

  const [installCommand, manualImport, ...stepCodes] = readAll(
    '#installation [data-testid="code"]',
  )
  const settings = document.querySelectorAll(
    '#api-reference [data-testid="part"], #api-reference [data-testid="setting"]',
  )

  return {
    title: document.querySelector('h1').textContent,
    description: readAll('[data-testid="description"]').join(''),
    installCommand,
    manualImport,
    stepTitle: readAll('#installation [data-testid="install-title"]').join(''),
    stepNote: readAll('#installation [data-testid="install-note"]').join(''),
    stepCodes,
    sample: readAll('#usage [data-testid="code"]').join(''),
    answers: [...document.querySelectorAll('[data-testid="answer"]')].map(
      function readAnswer(answer) {
        const words = answer.querySelector('[data-testid="answer-words"]')

        return {
          title: answer.querySelector('[data-testid="answer-title"]')
            .textContent,
          pieces: [...words.children].map(function readPiece(piece) {
            return {
              words: piece.textContent,
              address: piece.getAttribute('href') ?? '',
            }
          }),
          code: answer.querySelector('[data-testid="code"]')?.textContent ?? '',
        }
      },
    ),
    settings: [...settings].map(function readSetting(element) {
      if (element.dataset.testid == 'part') {
        return { partName: element.textContent }
      }

      function readPart(partName) {
        const part = element.querySelector(
          `[data-testid="setting-${partName}"]`,
        )

        return part?.textContent ?? ''
      }

      const kinds = element.querySelector('[data-testid="setting-kinds"]')

      return {
        name: readPart('name'),
        kinds: [...kinds.children].map(function readKind(kind) {
          return kind.textContent
        }),
        isRequired: readPart('required') != '',
        defaultValue: readPart('default'),
        meaning: readPart('meaning'),
      }
    }),
  }
}

function writeSetting(setting) {
  if (setting.partName != null) {
    return `\n### ${setting.partName}\n`
  }

  const kind = setting.kinds.join(' | ')
  const notes = []

  if (setting.isRequired) {
    notes.push(`${en.apiRequired}.`)
  }

  if (setting.defaultValue != '') {
    notes.push(`${en.apiDefault} ${setting.defaultValue}.`)
  }

  if (setting.meaning != '') {
    notes.push(setting.meaning)
  }

  return `- \`${setting.name}\` (\`${kind}\`): ${notes.join(' ')}`
}

function writeInstallStep(component) {
  if (component.stepTitle == '') {
    return []
  }

  const [command, sample] = component.stepCodes

  return [
    `### ${component.stepTitle}`,
    component.stepNote,
    writeCode(command, 'sh'),
    writeCode(sample, 'tsx'),
  ]
}

function writeAnswerPiece({ words, address }) {
  if (address == '') {
    return words
  }

  const fullAddress = new URL(address, siteUrl)

  return `[${words}](${fullAddress})`
}

function writeAnswer({ title, pieces, code }) {
  const paragraphs = [`### ${title}`, pieces.map(writeAnswerPiece).join('')]

  if (code != '') {
    paragraphs.push(writeCode(code, 'tsx'))
  }

  return paragraphs.join('\n\n')
}

function writeAnswers({ answers }) {
  if (answers.length == 0) {
    return []
  }

  return [`## ${en.sectionAnswers}`, ...answers.map(writeAnswer)]
}

function writeComponentText(component, fileName) {
  const settings = component.settings.map(writeSetting).join('\n')

  const paragraphs = [
    `# ${component.title}`,
    `> ${component.description}`,
    `Part of ${en.productName}. The page with live examples: ${siteUrl}/components/${fileName}`,
    `## ${en.referenceInstall}`,
    writeCode(component.installCommand, 'sh'),
    en.referenceManual,
    writeCode(component.manualImport, 'tsx'),
    ...writeInstallStep(component),
    `## ${en.referenceCode}`,
    writeCode(component.sample, 'tsx'),
    ...writeAnswers(component),
    `## ${en.referenceApi}`,
    settings.trim(),
  ]

  return `${paragraphs.join('\n\n')}\n`
}

function writeComponentLine({ title, fileName, description }) {
  const [firstSentence] = description.split('. ')

  return `- [${title}](${siteUrl}/components/${fileName}.md): ${firstSentence}`
}

function writeGroup(group) {
  const lines = group.components.map(writeComponentLine).join('\n')

  return `## ${group.title}\n\n${group.line}.\n\n${lines}`
}

function writePaidWork({ title, line, offers, license }) {
  const offerLines = offers.map(function writeOffer(offer) {
    return `- ${offer.replace('{pricing}', `${siteUrl}/pricing`)}`
  })

  return [
    `### ${title}`,
    line,
    offerLines.join('\n'),
    license.replace('{license}', `${siteUrl}/license`),
  ]
}

// The order of the parts is the one of https://llmstxt.org.
function writeOverview(groups, otherPages) {
  const componentCount = groups.flatMap(function listComponents(group) {
    return group.components
  }).length

  const paragraphs = [
    `# ${en.productName}`,
    `> ${home.title}. ${en.componentsBody.replace('{count}', componentCount)}`,
    `### ${withAi.title}`,
    withAi.skill.line,
    writeCode(withAi.skill.command, 'sh'),
    ...writePaidWork(withAi.paid),
    `### ${copy.needsTitle}`,
    copy.newLine,
    writeCode(copy.newCommand, 'sh'),
    copy.needsLine,
    `### ${copy.addTitle}`,
    copy.addLine,
    writeCode(copy.addCommand, 'sh'),
    copy.filesLine,
    writeCode(copy.files, ''),
    `### ${copy.useTitle}`,
    copy.useLine,
    `\`${copy.useFile}\`:`,
    writeCode(copy.useCode, 'tsx'),
    `### ${copy.phoneTitle}`,
    writeCode(copy.phoneCommand, 'sh'),
    `### ${copy.ownTitle}`,
    copy.ownLine,
    `\`${copy.ownFile}\`:`,
    writeCode(copy.ownCode, 'tsx'),
    ...groups.map(writeGroup),
    '## More',
    [
      ...otherPages.map(writePageLine),
      `- [Source code](${githubUrl}): The code of every component`,
    ].join('\n'),
  ]

  return `${paragraphs.join('\n\n')}\n`
}

// Takes one waiting component after the other, until none is left.
async function saveTextsOnOnePage(context, address, waitingComponents) {
  const page = await context.newPage()

  while (waitingComponents.length > 0) {
    const listed = waitingComponents.pop()

    await page.goto(`${address}/components/${listed.fileName}`)

    const component = await page.evaluate(readComponent)
    const text = writeComponentText(component, listed.fileName)

    listed.title = component.title
    listed.description = component.description
    await writeFile(`${builtFolder}/components/${listed.fileName}.md`, text)
  }
}

function writePageLine({ title, textAddress, description }) {
  return `- [${title}](${siteUrl}${textAddress}): ${description}`
}

// Runs in the browser.
function readSearchWords() {
  return {
    title: document.title,
    description: document.querySelector('meta[name="description"]').content,
  }
}

// The guides, the prices and the legal pages. Only the guides also get a text
// of their own, because people read them with an AI assistant. The list itself already says what
// the front page and the page of all components say.
async function readOtherPages(page, siteAddress) {
  const pagesForSearch = await listPagesForSearch()

  const listedPages = pagesForSearch.filter(function isOtherPage({ address }) {
    return address != '/' && address.startsWith('/components') == false
  })

  const otherPages = []

  for (const { address } of listedPages) {
    await page.goto(`${siteAddress}${address}`)

    const { title, description } = await page.evaluate(readSearchWords)
    const shortTitle = title.replace(` | ${en.productName}`, '')

    const guide = await page.evaluate(readGuide)

    if (guide == null) {
      otherPages.push({ title: shortTitle, textAddress: address, description })
      continue
    }

    const textAddress = `${address}.md`

    await writeFile(
      `${builtFolder}${textAddress}`,
      writeGuideText(guide, address),
    )
    otherPages.push({ title: shortTitle, textAddress, description })
  }

  return otherPages
}

// Reads the finished pages, so a text always says what its page says.
export async function saveAssistantTexts(site) {
  const context = await site.browser.newContext({ javaScriptEnabled: false })

  await context.route('**/*', loadOnlyThePage)

  const listPage = await context.newPage()

  await listPage.goto(`${site.address}/components/index`)

  const groups = await listPage.evaluate(readGroups)
  const waitingComponents = groups.flatMap(function listComponents(group) {
    return group.components
  })

  const pages = Array.from({ length: PAGE_COUNT }, function openPage() {
    return saveTextsOnOnePage(context, site.address, waitingComponents)
  })

  await Promise.all(pages)

  const otherPages = await readOtherPages(listPage, site.address)
  const overview = writeOverview(groups, otherPages)

  await writeFile(`${builtFolder}/llms.txt`, overview)
  await context.close()
}
