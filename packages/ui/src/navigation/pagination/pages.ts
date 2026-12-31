// Which page is open, and the words around the pages.
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import {
  type CurrentPageProps,
  canCountPages,
  readStepPresses,
  type StepLabelProps,
} from './parts'
import { englishPaginationWords, type PaginationWords } from './words'

interface PagesProps extends CurrentPageProps, StepLabelProps {
  pageLabels: readonly string[]
  showBreak?: boolean
}

// The page is kept here, or by the app when it passes one.
export function usePages({
  currentLabel: passedLabel,
  defaultCurrentLabel,
  onPageChange,
  pageLabels,
  showBreak = false,
  ...stepLabels
}: PagesProps) {
  const words = useWords('pagination', englishPaginationWords)
  const { previousLabel, nextLabel } = useStepLabels(stepLabels)

  // Undefined until somebody picks a page.
  const [pickedLabel, pickPage] = useOwnValue<string | undefined, string>(
    passedLabel,
    defaultCurrentLabel,
    onPageChange,
  )

  const currentLabel =
    passedLabel ??
    findOpenPage({ pickedLabel, pageLabels, hasHiddenPages: showBreak })

  const { pickPreviousPage, pickNextPage } = readStepPresses({
    currentLabel,
    onPickPage: pickPage,
    pageLabels,
    // The three dots stand for pages without a button, such as 4 to 9.
    hasHiddenPages: showBreak,
  })

  return {
    currentLabel,
    currentPlace: pageLabels.indexOf(currentLabel),
    pageOfPages: writePageOfPages(currentLabel, pageLabels, words),
    previousLabel,
    nextLabel,
    pickPage,
    pickPreviousPage,
    pickNextPage,
  }
}

interface PickedPage {
  pickedLabel: string | undefined
  pageLabels: readonly string[]
  hasHiddenPages: boolean
}

// A list can arrive later, or get shorter while somebody is on its last page.
export function findOpenPage({
  pickedLabel,
  pageLabels,
  hasHiddenPages,
}: PickedPage): string {
  if (pickedLabel == null) {
    return pageLabels[0] ?? ''
  }

  // Page 4 has no button of its own between 1, 2, 3 and 10.
  const isHiddenPage = hasHiddenPages && canCountPages(pickedLabel, pageLabels)

  if (pageLabels.includes(pickedLabel) || isHiddenPage) {
    return pickedLabel
  }

  return pageLabels.at(-1) ?? ''
}

function writePageOfPages(
  currentLabel: string,
  pageLabels: readonly string[],
  words: PaginationWords,
): string {
  const lastLabel = pageLabels.at(-1)

  // A list that is still empty has no page to name.
  if (lastLabel == null) {
    return ''
  }

  return words.pageOfPages(currentLabel, lastLabel)
}

// The words of the app on the two steps, or the ones of its language.
export function useStepLabels({ previousLabel, nextLabel }: StepLabelProps) {
  const words = useWords('pagination', englishPaginationWords)

  return {
    previousLabel: previousLabel ?? words.previous,
    nextLabel: nextLabel ?? words.next,
  }
}
