import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { listPagesForSearch } from '../build-steps/built-pages.ts'
import { comparison } from '../build-steps/comparison.ts'
import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'

const copyFolder = fileURLToPath(new URL('../src/copy', import.meta.url))
const NAME_MARK = '`'
const COUNTED_WORD = ' components'

interface ComponentAnswers {
  goodFor: string
  betterElsewhere: string
  realData: string
  realDataCode?: string
  links: Record<string, string>
}

interface AnsweredComponent {
  name: string
  answers: ComponentAnswers
}

interface Question {
  question: string
  answer: string
  code?: string
  links?: Record<string, string>
}

interface AskedComponent {
  name: string
  questions: Question[]
}

let site: BuiltSite
let page: Page

async function openSite() {
  site = await openBuiltSite()

  const context = await site.browser.newContext({ javaScriptEnabled: false })
  page = await context.newPage()
}

async function closeSite() {
  await site.close()
}

function listAnsweredComponents() {
  const answered: AnsweredComponent[] = []

  for (const fileName of readdirSync(copyFolder)) {
    const copy: { answers?: ComponentAnswers } = JSON.parse(
      readFileSync(`${copyFolder}/${fileName}`, 'utf8'),
    )

    // Some components have answers of their own, such as those of a chat.
    if (copy.answers?.goodFor != null) {
      answered.push({
        name: fileName.replace('.json', ''),
        answers: copy.answers,
      })
    }
  }

  return answered
}

function listAskedComponents() {
  const asked: AskedComponent[] = []

  for (const fileName of readdirSync(copyFolder)) {
    const copy: { askedQuestions?: Question[] } = JSON.parse(
      readFileSync(`${copyFolder}/${fileName}`, 'utf8'),
    )

    if (copy.askedQuestions != null) {
      asked.push({
        name: fileName.replace('.json', ''),
        questions: copy.askedQuestions,
      })
    }
  }

  return asked
}

// The marks around a name are for the page, it does not show them.
function writeAsShown(answer: string) {
  return answer.replaceAll(NAME_MARK, '')
}

// The numbers in front of the word "components".
function listWrittenCounts(text: string) {
  const textsBeforeWord = text.split(COUNTED_WORD).slice(0, -1)

  return textsBeforeWord
    .map(function readLastWord(textBefore) {
      const lastWord = textBefore.replaceAll('\n', ' ').split(' ').at(-1)

      return Number(lastWord)
    })
    .filter(function isCount(writtenCount) {
      return writtenCount > 0
    })
}

function describeAnswers() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('a component with answers shows them to everybody who opens its page, also without scripts', async function showsAnswers() {
    for (const { name, answers } of listAnsweredComponents()) {
      const { goodFor, betterElsewhere, realData, realDataCode } = answers

      await page.goto(`${site.address}/components/${name}`)

      const section = page.locator('#answers')
      const shownWords = await section
        .getByTestId('answer-words')
        .allInnerTexts()

      expect(shownWords, name).toEqual(
        [goodFor, betterElsewhere, realData].map(writeAsShown),
      )

      if (realDataCode != null) {
        const code = section.getByTestId('answer').getByTestId('code')

        expect(await code.textContent(), name).toBe(realDataCode)
      }
    }
  })

  test('a component without answers shows no empty part for them', async function leavesPartOut() {
    await page.goto(`${site.address}/components/button`)

    expect(await page.locator('#answers').count()).toBe(0)
  })

  test('the text for assistants has the answers of its page', function tellsAssistants() {
    for (const { name, answers } of listAnsweredComponents()) {
      const { goodFor, betterElsewhere, realData, realDataCode } = answers
      const text = readFileSync(`${builtFolder}/components/${name}.md`, 'utf8')

      if (realDataCode != null) {
        expect(text, name).toContain(realDataCode)
      }

      for (const answer of [goodFor, betterElsewhere, realData]) {
        for (const words of answer.split(NAME_MARK)) {
          expect(text, name).toContain(words)
        }
      }

      for (const linkedName of Object.keys(answers.links)) {
        expect(text, name).toContain(`[${linkedName}](https://`)
      }
    }
  })

  test('the questions about a component and their answers stand on its page, also without scripts', async function showsQuestions() {
    const askedComponents = listAskedComponents()

    expect(askedComponents.length).toBeGreaterThan(0)

    for (const { name, questions } of askedComponents) {
      await page.goto(`${site.address}/components/${name}`)

      const section = page.locator('#questions')
      const titles = await section.getByTestId('answer-title').allInnerTexts()
      const words = await section.getByTestId('answer-words').allInnerTexts()
      const codes = await section.getByTestId('code').allTextContents()

      const writtenTitles = questions.map(function readTitle(asked) {
        return asked.question
      })
      const writtenWords = questions.map(function readWords(asked) {
        return writeAsShown(asked.answer)
      })
      const writtenCodes = questions.flatMap(function readCode(asked) {
        return asked.code ?? []
      })

      expect(titles, name).toEqual(writtenTitles)
      expect(words, name).toEqual(writtenWords)
      expect(codes, name).toEqual(writtenCodes)
    }
  }, 120_000)

  test('the text for assistants has the questions of its page', function tellsQuestions() {
    for (const { name, questions } of listAskedComponents()) {
      const text = readFileSync(`${builtFolder}/components/${name}.md`, 'utf8')

      for (const { question, answer, code, links } of questions) {
        expect(text, name).toContain(`### ${question}`)

        for (const words of answer.split(NAME_MARK)) {
          expect(text, name).toContain(words)
        }

        if (code != null) {
          expect(text, name).toContain(code)
        }

        for (const linkedName of Object.keys(links ?? {})) {
          expect(text, name).toContain(`[${linkedName}](https://`)
        }
      }
    }
  })

  test('the site says one number of components everywhere', async function saysOneNumber() {
    const assistantTexts = readdirSync(`${builtFolder}/components`).filter(
      function isAssistantText(fileName) {
        return fileName.endsWith('.md')
      },
    )
    const texts = [readFileSync(`${builtFolder}/llms.txt`, 'utf8')]

    const pagesForSearch = await listPagesForSearch()
    // The comparison counts other libraries too, and ours without the screens. The
    // next test adds its two numbers up.
    const pagesAboutTheKit = pagesForSearch.filter(function isAboutTheKit({
      address,
    }) {
      return (
        address.startsWith('/components/') == false && address != '/compare'
      )
    })

    for (const { address } of pagesAboutTheKit) {
      await page.goto(`${site.address}${address}`)

      const description = page.locator('meta[name="description"]')

      texts.push(await page.locator('body').innerText())

      const descriptionText = await description.getAttribute('content')

      if (descriptionText == null) {
        throw new Error(`The page ${address} has no description`)
      }

      texts.push(descriptionText)
    }

    const writtenCounts = texts.flatMap(listWrittenCounts)

    expect(writtenCounts.length).toBeGreaterThan(0)
    expect([...new Set(writtenCounts)]).toEqual([assistantTexts.length])
  })

  test('the components and screens of the comparison add up to that number', async function addsUp() {
    const { components, screens } = comparison.numbers
    const pagesForSearch = await listPagesForSearch()
    const componentPages = pagesForSearch.filter(function isComponent(page) {
      return page.address.startsWith('/components/')
    })

    await page.goto(`${site.address}/compare`)

    const firstWords = await page.locator('#compare-hero').innerText()

    expect(firstWords).toContain(
      `${components} free components and ${screens} whole screens`,
    )
    expect(components + screens).toBe(componentPages.length)
  })
}

describe('what a page answers', { timeout: 60_000 }, describeAnswers)
