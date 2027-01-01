import { readFileSync } from 'node:fs'
import { URL } from 'node:url'

// Every component with its { name, title, group, description, page }. The website
// writes this file: pnpm --filter website facts
const LIST_FILE = new URL('./component-list.json', import.meta.url)

interface ComponentFacts {
  name: string
  title: string
  group: string
  description: string
  page: string
}

export function readComponentList() {
  const components: ComponentFacts[] = JSON.parse(
    readFileSync(LIST_FILE, 'utf8'),
  )

  return components
}

const BETWEEN_WORDS = ['-', ',', '.', ':', '(', ')', '/']

function splitWords(text: string) {
  let words = text.toLowerCase()

  for (const sign of BETWEEN_WORDS) {
    words = words.replaceAll(sign, ' ')
  }

  return words.split(' ').filter(Boolean)
}

// "ring" finds "rings" and not "brings".
function hasWord(text: string, searchedWord: string) {
  return splitWords(text).some(function startsTheSame(word) {
    return word.startsWith(searchedWord)
  })
}

// The components that have every word, first the ones with a word in the name.
export function searchComponents(query: string) {
  const searchedWords = splitWords(query)

  const found = readComponentList().filter(function hasEveryWord(component) {
    const { name, title, group, description } = component
    const text = [name, title, group, description].join(' ')

    return searchedWords.every(function isInText(word) {
      return hasWord(text, word)
    })
  })

  function hasWordInName({ name }: ComponentFacts) {
    return searchedWords.some(function isInName(word) {
      return hasWord(name, word)
    })
  }

  const foundByName = found.filter(hasWordInName)
  const foundByText = found.filter(function isNotInName(component) {
    return hasWordInName(component) == false
  })

  return [...foundByName, ...foundByText]
}
