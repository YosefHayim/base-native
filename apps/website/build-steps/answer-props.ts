import { readFileSync } from 'node:fs'

import { websiteFolder } from './component-parts.ts'

// A component page shows "When to use" and "Questions" only when the words of the
// component have them. The words of the prompt suggestions have "answers" too,
// those of an assistant, so "When to use" counts only with its goodFor text.
export function writeAnswerProps(componentName: string) {
  const copyFile = `${websiteFolder}/copy/${componentName}.json`
  const copyText = readFileSync(copyFile, 'utf8')
  const copy: { answers?: { goodFor?: unknown }; askedQuestions?: unknown } =
    JSON.parse(copyText)

  let answerProps = ''

  if (copy.answers?.goodFor != null) {
    answerProps += '\n      answers={copy.answers}'
  }

  if (copy.askedQuestions != null) {
    answerProps += '\n      askedQuestions={copy.askedQuestions}'
  }

  return answerProps
}
