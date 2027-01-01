// The questions in the words of the components, as their tests read them.
import ts from 'typescript'

import { appFolder } from '@/docs/checks/list-type-problems'
import type { Answers, Question } from './component-answers'

interface Copy {
  answers?: Partial<Answers>
  askedQuestions?: Question[]
}

interface AskedComponent {
  name: string
  questions: Question[]
}

// "src/components/buttons/button/words.json" holds the words of the button.
const wordsEnding = '/words.json'
const componentsFolder = `${appFolder}/src/components`

export function readCopies() {
  return ts.sys
    .readDirectory(componentsFolder, ['.json'])
    .filter(function holdsWords(filePath) {
      return filePath.endsWith(wordsEnding)
    })
    .map(function readOne(filePath) {
      const written = ts.sys.readFile(filePath) ?? '{}'
      const copy: Copy = JSON.parse(written)
      const name = filePath.replace(wordsEnding, '').split('/').at(-1) ?? ''

      return { name, copy }
    })
}

export function listAskedComponents() {
  const found: AskedComponent[] = []

  for (const { name, copy } of readCopies()) {
    if (copy.askedQuestions != null) {
      found.push({ name, questions: copy.askedQuestions })
    }
  }

  return found
}
