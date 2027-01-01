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

const copyFolder = `${appFolder}/src/copy`

export function readCopies() {
  return ts.sys
    .readDirectory(copyFolder, ['.json'])
    .map(function readOne(filePath) {
      const written = ts.sys.readFile(filePath) ?? '{}'
      const copy: Copy = JSON.parse(written)
      const name = filePath.replace(`${copyFolder}/`, '').replace('.json', '')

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
