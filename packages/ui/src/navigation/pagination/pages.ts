// Which page is open, and the words around the pages.
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import {
  type CurrentPageProps,
  readStepPresses,
  type StepLabelProps,
} from './parts'
import { englishPaginationWords } from './words'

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
  const firstLabel = pageLabels[0] ?? ''
  const lastLabel = pageLabels.at(-1) ?? ''

  const [currentLabel, pickPage] = useOwnValue(
    passedLabel,
    defaultCurrentLabel ?? firstLabel,
    onPageChange,
  )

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
    pageOfPages: words.pageOfPages(currentLabel, lastLabel),
    previousLabel,
    nextLabel,
    pickPage,
    pickPreviousPage,
    pickNextPage,
  }
}

// The words of the app on the two steps, or the ones of its language.
export function useStepLabels({ previousLabel, nextLabel }: StepLabelProps) {
  const words = useWords('pagination', englishPaginationWords)

  return {
    previousLabel: previousLabel ?? words.previous,
    nextLabel: nextLabel ?? words.next,
  }
}
