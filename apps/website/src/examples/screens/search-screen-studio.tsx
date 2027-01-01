import { ScreenPicture } from 'touchmade/parts/screen-picture'
import type {
  SearchAnswer,
  SearchRequest,
  SearchResult,
} from 'touchmade/search-screen'

import copy from '@/copy/search-screen.json'
import { facesByName } from '@/docs/example-apps/example-people'

import { ClassDay, PotteryPicture } from './search-screen-pictures'

interface Findable {
  title: string
  line: string
  // What people type instead, such as gift.
  otherWords: string
  filterIds: readonly string[]
}

// As slow as a real server, so the pause between typing and finding is real.
const SERVER_MILLISECONDS = 260

const PICTURE_SIDE = 48

// Stands in for the server of the studio.
export async function searchStudio(
  request: SearchRequest,
): Promise<SearchAnswer> {
  await new Promise(function wait(finish) {
    setTimeout(finish, SERVER_MILLISECONDS)
  })

  return findInStudio(request)
}

export function findInStudio({
  text,
  filterIds,
}: Pick<SearchRequest, 'text' | 'filterIds'>): SearchAnswer {
  const words = text.toLowerCase().split(' ')

  function isFound(entry: Findable): boolean {
    const everything =
      `${entry.title} ${entry.line} ${entry.otherWords}`.toLowerCase()

    const hasEveryWord = words.every(function isInside(word) {
      return everything.includes(word)
    })

    const passesFilters = filterIds.every(function isMet(filterId) {
      return entry.filterIds.includes(filterId)
    })

    return hasEveryWord && passesFilters
  }

  const { groupTitles } = copy
  const completions = copy.completions.filter(function goesOn(completion) {
    return completion.startsWith(text.toLowerCase()) && completion != text
  })

  return {
    completions,
    closest: findClosest(text),
    groups: [
      {
        id: 'pieces',
        title: groupTitles.pieces,
        results: copy.pieces.filter(isFound).map(showPiece),
      },
      {
        id: 'classes',
        title: groupTitles.classes,
        results: copy.classes.filter(isFound).map(showClass),
      },
      {
        id: 'people',
        title: groupTitles.people,
        results: copy.people.filter(isFound).map(showPerson),
      },
      {
        id: 'questions',
        title: groupTitles.questions,
        results: copy.questions.filter(isFound).map(showQuestion),
      },
    ],
  }
}

export function findTitle(resultId: string): string {
  const everything = [
    ...copy.pieces,
    ...copy.classes,
    ...copy.people,
    ...copy.questions,
  ]

  const openedEntry = everything.find(function isOpened({ id }) {
    return id == resultId
  })

  return openedEntry?.title ?? ''
}

// The same letters in another order, such as galze for glaze.
function findClosest(text: string): string[] {
  const typedLetters = sortLetters(text.toLowerCase())

  return copy.knownWords.filter(function isMixedUp(word) {
    return word != text.toLowerCase() && sortLetters(word) == typedLetters
  })
}

function sortLetters(word: string): string {
  return word.split('').sort().join('')
}

function showPiece(piece: (typeof copy.pieces)[number]): SearchResult {
  return {
    id: piece.id,
    title: piece.title,
    line: piece.line,
    value: piece.value,
    picture: <PotteryPicture form={piece.form} glaze={piece.glaze} />,
  }
}

function showClass(studioClass: (typeof copy.classes)[number]): SearchResult {
  return {
    id: studioClass.id,
    title: studioClass.title,
    line: studioClass.line,
    value: studioClass.value,
    picture: <ClassDay day={studioClass.day} month={studioClass.month} />,
  }
}

function showPerson(person: (typeof copy.people)[number]): SearchResult {
  return {
    id: person.id,
    title: person.title,
    line: person.line,
    picture: (
      <ScreenPicture
        name={person.title}
        person={facesByName[person.title]}
        side={PICTURE_SIDE}
      />
    ),
  }
}

function showQuestion(question: (typeof copy.questions)[number]): SearchResult {
  return {
    id: question.id,
    title: question.title,
    line: question.line,
    icon: 'help',
  }
}
