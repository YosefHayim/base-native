import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'

const copyFolder = fileURLToPath(new URL('../src/copy', import.meta.url))
const NAME_MARK = '`'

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

function describeQuestions() {
  beforeAll(openSite)
  afterAll(closeSite)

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
      // The marks around a name are for the page, it does not show them.
      const writtenWords = questions.map(function readWords(asked) {
        return asked.answer.replaceAll(NAME_MARK, '')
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
}

describe(
  'the questions about a component on the built site',
  {
    timeout: 60_000,
  },
  describeQuestions,
)
