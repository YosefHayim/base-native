import { isValidElement, type ReactElement, type ReactNode } from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  PaginationAdvanced,
  PaginationButtonGroup,
  PaginationLink,
  PaginationMinimal,
  PaginationNext,
  PaginationPrevious,
  readLeadingLabels,
} from './pagination'

vi.mock('react-native', async function readPhoneScreen(importOriginal) {
  const reactNative = await importOriginal<object>()

  function useWindowDimensions() {
    return { width: 390, height: 844 }
  }

  return { ...reactNative, useWindowDimensions }
})

// The parts are called here as plain functions, so nothing can hand them the
// app's words. They get the English ones.
vi.mock('../../hooks/use-words', function readEnglishWords() {
  function useWords(_control: string, englishWords: object) {
    return englishWords
  }

  return { useWords }
})

// Nothing remembers a page here either, so every test passes one.
vi.mock('../../hooks/use-own-value', function readPassedPage() {
  function useOwnValue(
    passedPage: string,
    _firstPage: string,
    onChange: (page: string) => void,
  ) {
    return [passedPage, onChange]
  }

  return { useOwnValue }
})

// For the same reason nothing glides here: every link draws its own mark.
vi.mock(
  '../../motion/travelling-mark/travelling-mark',
  async function readRestingMark(importOriginal) {
    const travellingMark = await importOriginal<object>()

    function useMarkStop(isChosen: boolean) {
      return { stopRef: null, hasOwnMark: isChosen }
    }

    return { ...travellingMark, useMarkStop }
  },
)

interface DrawnProps {
  children?: ReactNode
  style?: (press: { pressed: boolean }) => object[]
}

type Drawn = ReactElement<DrawnProps>

function draw(element: Drawn) {
  const component = element.type as (props: DrawnProps) => Drawn | null

  return component(element.props)
}

function readButtonLook(control: Drawn) {
  const pressable = draw(control) as Drawn
  const looks = pressable.props.style?.({ pressed: false }) ?? []

  return Object.assign({}, ...looks)
}

function readShownWords(control: Drawn, facePlace: number) {
  const parts = control.props.children as Drawn[]
  const face = draw(parts[facePlace] as Drawn)

  return face?.props.children
}

function keepsAWordedPageLinkItsOwnWidth() {
  const link = PaginationLink({ children: 'Load more', size: 'md' })

  expect(readButtonLook(link as Drawn).width).toBeUndefined()
}

function showsTheCallersWordsOnAPhone() {
  const previous = PaginationPrevious({ children: 'Older' }) as Drawn
  const next = PaginationNext({ children: 'Newer' }) as Drawn

  expect(readShownWords(previous, 1)).toBe('Older')
  expect(readShownWords(next, 0)).toBe('Newer')
  expect(readButtonLook(previous).width).toBeUndefined()
}

function leavesOutOurWordsOnAPhone() {
  const previous = PaginationPrevious({}) as Drawn

  expect(readShownWords(previous, 1)).toBeUndefined()
  expect(readButtonLook(previous).width).toBe(36)
}

function describePagination() {
  test(
    'keeps a worded page link its own width on a phone',
    keepsAWordedPageLinkItsOwnWidth,
  )
  test('always shows the words the caller gave', showsTheCallersWordsOnAPhone)
  test(
    'shows only a square arrow when the caller gave no words',
    leavesOutOurWordsOnAPhone,
  )
}

describe('Pagination on a phone', describePagination)

interface Pressable {
  children?: ReactNode
  label?: string
  onPress?: () => void
}

function findPress(node: ReactNode, words: string): (() => void) | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const press = findPress(child, words)

      if (press != null) {
        return press
      }
    }

    return null
  }

  if (isValidElement<Pressable>(node) == false) {
    return null
  }

  const { children, label, onPress } = node.props

  if (onPress != null && (children == words || label == words)) {
    return onPress
  }

  return findPress(children, words)
}

const pageChoice = {
  currentLabel: '2',
  nextLabel: 'Next',
  pageLabels: ['1', '2', '3'],
  previousLabel: 'Previous',
}

function picksTheFollowingPageInAButtonGroup() {
  const onPickPage = vi.fn()
  const group = PaginationButtonGroup({
    ...pageChoice,
    align: 'center',
    onPageChange: onPickPage,
  })

  findPress(group, 'Next')?.()

  expect(onPickPage).toHaveBeenCalledWith('3')
}

function picksTheFollowingPageInTheAdvancedLayout() {
  const onPickPage = vi.fn()
  const advanced = PaginationAdvanced({
    ...pageChoice,
    caption: 'Page 2 of 3',
    centered: false,
    onPageChange: onPickPage,
    showBreak: false,
  })

  findPress(advanced, 'Next')?.()

  expect(onPickPage).toHaveBeenCalledWith('3')
}

function movesOnInTheMinimalLayout() {
  const onPressNext = vi.fn()
  const minimal = PaginationMinimal({
    align: 'center',
    caption: 'Page 2 of 3',
    framed: false,
    nextLabel: 'Next',
    onNextPress: onPressNext,
    previousLabel: 'Previous',
  })

  findPress(minimal, 'Next')?.()

  expect(onPressNext).toHaveBeenCalledOnce()
}

function describeConnectedLayouts() {
  test('button group picks the next page', picksTheFollowingPageInAButtonGroup)
  test(
    'advanced layout picks the next page',
    picksTheFollowingPageInTheAdvancedLayout,
  )
  test('minimal layout asks for the next page', movesOnInTheMinimalLayout)
}

describe('Pagination next button', describeConnectedLayouts)

const hiddenPagesChoice = {
  ...pageChoice,
  caption: 'Page 3 of 10',
  centered: false,
  pageLabels: ['1', '2', '3', '10'],
  showBreak: true,
}

function pressBesideHiddenPages(currentLabel: string, words: string) {
  const onPickPage = vi.fn()
  const advanced = PaginationAdvanced({
    ...hiddenPagesChoice,
    currentLabel,
    onPageChange: onPickPage,
  })

  findPress(advanced, words)?.()

  return onPickPage
}

function opensTheFirstHiddenPage() {
  expect(pressBesideHiddenPages('3', 'Next')).toHaveBeenCalledWith('4')
}

function opensTheHiddenPageBeforeTheLast() {
  expect(pressBesideHiddenPages('10', 'Previous')).toHaveBeenCalledWith('9')
}

function movesOnFromAHiddenPage() {
  expect(pressBesideHiddenPages('4', 'Next')).toHaveBeenCalledWith('5')
}

function stopsAtTheLastPage() {
  expect(pressBesideHiddenPages('10', 'Next')).not.toHaveBeenCalled()
  expect(pressBesideHiddenPages('1', 'Previous')).not.toHaveBeenCalled()
}

// Pages 2, 3 and 4 hide between 1 and 5, too near the start to count back from.
function showsNoPageBeforeTheFirst() {
  const pageLabels = ['1', '5', '6', '20']

  function showPagesOn(currentLabel: string) {
    return readLeadingLabels({ currentLabel, pageLabels, showsBreak: true })
  }

  expect(showPagesOn('2')).toEqual(['1', '2', '3'])
  expect(showPagesOn('4')).toEqual(['2', '3', '4'])
}

function describeHiddenPages() {
  test('no page comes before the first one', showsNoPageBeforeTheFirst)
  test('next opens the first hidden page', opensTheFirstHiddenPage)
  test(
    'previous opens the hidden page before the last',
    opensTheHiddenPageBeforeTheLast,
  )
  test('next moves on from a hidden page', movesOnFromAHiddenPage)
  test('nothing lies past the first and last page', stopsAtTheLastPage)
}

describe('Pagination with hidden pages', describeHiddenPages)
