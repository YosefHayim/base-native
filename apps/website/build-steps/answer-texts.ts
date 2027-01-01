// The answers of a component page, written for its plain text file.
import { siteUrl } from '../src/docs/shell/docs-urls.ts'
import { writeCode } from './written-code.ts'

// A piece of an answer with an address is a link.
interface AnswerPiece {
  words: string
  address: string
}

interface ShownAnswer {
  title: string
  pieces: AnswerPiece[]
  code: string
}

function writeAnswerPiece({ words, address }: AnswerPiece) {
  if (address == '') {
    return words
  }

  const fullAddress = new URL(address, siteUrl)

  return `[${words}](${fullAddress})`
}

function writeAnswer({ title, pieces, code }: ShownAnswer) {
  const paragraphs = [`### ${title}`, pieces.map(writeAnswerPiece).join('')]

  if (code != '') {
    paragraphs.push(writeCode(code, 'tsx'))
  }

  return paragraphs.join('\n\n')
}

// Nothing when the page doesn't have this part.
export function writeAnswerSection(title: string, answers: ShownAnswer[]) {
  if (answers.length == 0) {
    return []
  }

  return [`## ${title}`, ...answers.map(writeAnswer)]
}
