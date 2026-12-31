import { readFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import type { BrowserContext, Page } from 'playwright'

import type gettingStartedWords from '../src/copy/getting-started.json'
import type homeWords from '../src/copy/home.json'
import type withAiWords from '../src/copy/with-ai.json'
import { githubUrl, siteUrl } from '../src/docs/shell/docs-urls.ts'
import type englishWords from '../src/en.json'
import { listPagesForSearch } from './built-pages.ts'
import { writeComparisonText } from './comparison.ts'
import { readGuide, writeGuideText } from './guide-texts.ts'
import { type BuiltSite, builtFolder } from './open-built-site.ts'
import { loadOnlyThePage } from './read-pages.ts'
import { writeCode } from './written-code.ts'

// So many pages are read at the same time.
const PAGE_COUNT = 4

const COMPARISON_PAGE = '/compare'

type ListedGroup = ReturnType<typeof readGroups>[number]
type ListedComponent = ListedGroup['components'][number]
type ComponentPage = ReturnType<typeof readComponent>
type Answer = ComponentPage['answers'][number]
type AnswerPiece = Answer['pieces'][number]
type Setting = ComponentPage['settings'][number]

// A page that isn't about one component, as the overview lists it.
interface OtherPage {
  title: string
  textAddress: string
  description: string
}

function readCopy(fileName: string) {
  const file = new URL(`../src/${fileName}`, import.meta.url)

  return JSON.parse(readFileSync(file, 'utf8'))
}

const en: typeof englishWords = readCopy('en.json')
const home: typeof homeWords = readCopy('copy/home.json')
const copy: typeof gettingStartedWords = readCopy('copy/getting-started.json')
const withAi: typeof withAiWords = readCopy('copy/with-ai.json')

// Runs in the browser, on the page that shows all components.
function readGroups() {
  const titles = [...document.querySelectorAll('h2')]

  return titles.map(function readGroup(title) {
    const group = title.parentElement?.parentElement
    const line = title.nextElementSibling

    if (group == null || line == null) {
      throw new Error(`The group ${title.textContent} has no line or no links.`)
    }

    const links = [...group.querySelectorAll('a[href*="/components/"]')]

    return {
      title: title.textContent,
      line: line.textContent,
      components: links.map(function readLink(link) {
        const fileName = link.getAttribute('href')?.split('/').at(-1) ?? ''

        // The page of the component says these two, when it is read.
        return { fileName, title: '', description: '' }
      }),
    }
  })
}

// Runs in the browser, on the page of one component.
function readComponent() {
  function readAll(selector: string) {
    const found = [...document.querySelectorAll(selector)]

    return found.map(function readText(element) {
      return element.textContent
    })
  }

  function findPart(parent: ParentNode, selector: string) {
    const part = parent.querySelector(selector)

    if (part == null) {
      throw new Error(`The page has no ${selector}.`)
    }

    return part
  }

  // The plain text of a page has the same answers as the page, read from one of
  // its two parts: "answers" (when to use it) or "questions".
  function readAnswers(sectionId: string) {
    const answers = document.querySelectorAll(
      `#${sectionId} [data-testid="answer"]`,
    )

    return [...answers].map(function readAnswer(answer) {
      const wordsPart = findPart(answer, '[data-testid="answer-words"]')

      return {
        title: findPart(answer, '[data-testid="answer-title"]').textContent,
        pieces: [...wordsPart.children].map(function readPiece(piece) {
          return {
            words: piece.textContent,
            address: piece.getAttribute('href') ?? '',
          }
        }),
        code: answer.querySelector('[data-testid="code"]')?.textContent ?? '',
      }
    })
  }

  const [installCommand = '', manualImport = '', ...stepCodes] = readAll(
    '#installation [data-testid="code"]',
  )
  const settings = document.querySelectorAll(
    '#api-reference [data-testid="part"], #api-reference [data-testid="setting"]',
  )

  return {
    title: findPart(document, 'h1').textContent,
    description: readAll('[data-testid="description"]').join(''),
    installCommand,
    manualImport,
    stepTitle: readAll('#installation [data-testid="install-title"]').join(''),
    stepNote: readAll('#installation [data-testid="install-note"]').join(''),
    stepCodes,
    sample: readAll('#usage [data-testid="code"]').join(''),
    // The browser gets this function alone, so it can't use the ids of the app.
    answers: readAnswers('answers'),
    questions: readAnswers('questions'),
    settings: [...settings].map(function readSetting(element) {
      if (element.getAttribute('data-testid') == 'part') {
        return { partName: element.textContent }
      }

      function readPart(partName: string) {
        const part = element.querySelector(
          `[data-testid="setting-${partName}"]`,
        )

        return part?.textContent ?? ''
      }

      const kinds = findPart(element, '[data-testid="setting-kinds"]')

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

function writeSetting(setting: Setting) {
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

function writeInstallStep(component: ComponentPage) {
  if (component.stepTitle == '') {
    return []
  }

  const [command = '', sample = ''] = component.stepCodes

  return [
    `### ${component.stepTitle}`,
    component.stepNote,
    writeCode(command, 'sh'),
    writeCode(sample, 'tsx'),
  ]
}

function writeAnswerPiece({ words, address }: AnswerPiece) {
  if (address == '') {
    return words
  }

  const fullAddress = new URL(address, siteUrl)

  return `[${words}](${fullAddress})`
}

function writeAnswer({ title, pieces, code }: Answer) {
  const paragraphs = [`### ${title}`, pieces.map(writeAnswerPiece).join('')]

  if (code != '') {
    paragraphs.push(writeCode(code, 'tsx'))
  }

  return paragraphs.join('\n\n')
}

// Nothing when the page doesn't have this part.
function writeAnswerSection(title: string, answers: Answer[]) {
  if (answers.length == 0) {
    return []
  }

  return [`## ${title}`, ...answers.map(writeAnswer)]
}

function writeComponentText(component: ComponentPage, fileName: string) {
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
    ...writeAnswerSection(en.sectionAnswers, component.answers),
    `## ${en.referenceApi}`,
    settings.trim(),
    ...writeAnswerSection(en.sectionQuestions, component.questions),
  ]

  return `${paragraphs.join('\n\n')}\n`
}

function writeComponentLine({ title, fileName, description }: ListedComponent) {
  const [firstSentence] = description.split('. ')

  return `- [${title}](${siteUrl}/components/${fileName}.md): ${firstSentence}`
}

function writeGroup(group: ListedGroup) {
  const lines = group.components.map(writeComponentLine).join('\n')

  return `## ${group.title}\n\n${group.line}.\n\n${lines}`
}

function writePaidWork({
  title,
  line,
  offers,
  license,
}: typeof withAiWords.paid) {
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
function writeOverview(groups: ListedGroup[], otherPages: OtherPage[]) {
  const componentCount = groups.flatMap(function listComponents(group) {
    return group.components
  }).length

  const paragraphs = [
    `# ${en.productName}`,
    `> ${home.title}. ${en.componentsBody.replace('{count}', String(componentCount))}`,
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
async function saveTextsOnOnePage(
  context: BrowserContext,
  address: string,
  waitingComponents: ListedComponent[],
) {
  const page = await context.newPage()
  let listed = waitingComponents.pop()

  while (listed != null) {
    await page.goto(`${address}/components/${listed.fileName}`)

    const component = await page.evaluate(readComponent)
    const text = writeComponentText(component, listed.fileName)

    listed.title = component.title
    listed.description = component.description
    await writeFile(`${builtFolder}/components/${listed.fileName}.md`, text)
    listed = waitingComponents.pop()
  }
}

function writePageLine({ title, textAddress, description }: OtherPage) {
  return `- [${title}](${siteUrl}${textAddress}): ${description}`
}

// Runs in the browser.
function readSearchWords() {
  const description = document.querySelector('meta[name="description"]')

  if (description instanceof HTMLMetaElement == false) {
    throw new Error('The page has no description.')
  }

  return {
    title: document.title,
    description: description.content,
  }
}

// The guides, the comparison, the prices and the legal pages. Only the guides and
// the comparison also get a text of their own, because people read them with an
// AI assistant. The list itself already says what the front page and the page of
// all components say.
async function readOtherPages(page: Page, siteAddress: string) {
  const pagesForSearch = await listPagesForSearch()

  const listedPages = pagesForSearch.filter(function isOtherPage({ address }) {
    return address != '/' && address.startsWith('/components') == false
  })

  const otherPages: OtherPage[] = []

  for (const { address } of listedPages) {
    await page.goto(`${siteAddress}${address}`)

    const { title, description } = await page.evaluate(readSearchWords)
    const shortTitle = title.replace(` | ${en.productName}`, '')

    const guide = await page.evaluate(readGuide)

    if (address == COMPARISON_PAGE) {
      const textAddress = `${address}.md`

      await writeFile(
        `${builtFolder}${textAddress}`,
        writeComparisonText(`${siteUrl}${address}`),
      )
      otherPages.push({ title: shortTitle, textAddress, description })
      continue
    }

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
export async function saveAssistantTexts(site: BuiltSite) {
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
