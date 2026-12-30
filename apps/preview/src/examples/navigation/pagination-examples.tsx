import { useState } from 'react'
import { StyleSheet, useWindowDimensions } from 'react-native'
import {
  PaginationAdvanced,
  PaginationButtonGroup,
  PaginationDots,
  PaginationMinimal,
  PaginationNumbered,
} from 'touchmade/pagination'

import copy from '@/copy/pagination.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
  type ExampleSpan,
} from '@/docs/component-page/example-case'

type PaginationKind =
  'numbered' | 'minimal' | 'buttonGroup' | 'advanced' | 'dots'

const MINIMAL_LAST_PAGE = 10

interface PaginationExampleProps {
  api: string
  kind: PaginationKind
  name: string
  span: ExampleSpan
}

function NumberedPages() {
  const [currentPage, setCurrentPage] = useState(copy.pageOne)

  function handlePagePress(pageLabel: string) {
    setCurrentPage(pageLabel)
  }

  return (
    <PaginationNumbered
      currentLabel={currentPage}
      framed={false}
      nextLabel={copy.next}
      onPageChange={handlePagePress}
      pageLabels={NUMBERED_PAGE_LABELS}
      previousLabel={copy.previous}
      showBreak={true}
      style={styles.bar}
    />
  )
}

function DotPages() {
  const [currentPage, setCurrentPage] = useState(copy.pageOne)

  function handlePagePress(pageLabel: string) {
    setCurrentPage(pageLabel)
  }

  return (
    <PaginationDots
      currentLabel={currentPage}
      pages={DOT_PAGES}
      style={styles.bar}
      onPageChange={handlePagePress}
    />
  )
}

function MinimalPages() {
  const [pageNumber, setPageNumber] = useState(1)
  const caption = `${copy.pageWord} ${pageNumber} ${copy.ofWord} ${MINIMAL_LAST_PAGE}`

  function goToPreviousPage() {
    if (pageNumber > 1) {
      setPageNumber(pageNumber - 1)
    }
  }

  function goToNextPage() {
    if (pageNumber < MINIMAL_LAST_PAGE) {
      setPageNumber(pageNumber + 1)
    }
  }

  return (
    <PaginationMinimal
      align="center"
      caption={caption}
      framed={false}
      nextLabel={copy.next}
      onNextPress={goToNextPage}
      onPreviousPress={goToPreviousPage}
      previousLabel={copy.previous}
    />
  )
}

function ButtonGroupPages() {
  const [currentPage, setCurrentPage] = useState(copy.pageOne)

  return (
    <PaginationButtonGroup
      align="center"
      currentLabel={currentPage}
      nextLabel={copy.next}
      onPageChange={setCurrentPage}
      pageLabels={SHORT_PAGE_LABELS}
      previousLabel={copy.previous}
    />
  )
}

function AdvancedPages() {
  const [currentPage, setCurrentPage] = useState(copy.pageOne)
  const caption = `${copy.pageWord} ${currentPage} ${copy.ofWord} ${SHORT_PAGE_LABELS.length}`
  const viewport = useWindowDimensions()
  let previousLabel = copy.previous
  let nextLabel = copy.next

  // The words do not fit beside the page numbers on a phone.
  if (viewport.width < 480) {
    previousLabel = ''
    nextLabel = ''
  }

  return (
    <PaginationAdvanced
      caption={caption}
      currentLabel={currentPage}
      centered={false}
      nextLabel={nextLabel}
      onPageChange={setCurrentPage}
      pageLabels={SHORT_PAGE_LABELS}
      previousLabel={previousLabel}
      showBreak={false}
      style={styles.wrapping}
    />
  )
}

function PaginationExample({ kind }: PaginationExampleProps) {
  if (kind == 'numbered') {
    return <NumberedPages />
  }

  if (kind == 'minimal') {
    return <MinimalPages />
  }

  if (kind == 'buttonGroup') {
    return <ButtonGroupPages />
  }

  if (kind == 'advanced') {
    return <AdvancedPages />
  }

  return <DotPages />
}

function showPaginationExample(example: PaginationExampleProps) {
  return (
    <ExampleCase
      api={example.api}
      key={example.kind}
      name={example.name}
      span={example.span}
    >
      <PaginationExample
        api={example.api}
        kind={example.kind}
        name={example.name}
        span={example.span}
      />
    </ExampleCase>
  )
}

export function PaginationExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.kindsNote} title={copy.kindsTitle}>
        {PAGINATION_EXAMPLES.map(showPaginationExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  bar: {
    alignSelf: 'stretch',
  },
  wrapping: {
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
})

const SHORT_PAGE_LABELS: readonly string[] = [
  copy.pageOne,
  copy.pageTwo,
  copy.pageThree,
]

const NUMBERED_PAGE_LABELS: readonly string[] = [
  copy.pageOne,
  copy.pageTwo,
  copy.pageThree,
  copy.pageTen,
]

const DOT_PAGES = [
  { caption: copy.firstPageCaption, label: copy.pageOne },
  { caption: copy.secondPageCaption, label: copy.pageTwo },
  { caption: copy.thirdPageCaption, label: copy.pageThree },
  { caption: copy.fourthPageCaption, label: copy.pageFour },
]

const PAGINATION_EXAMPLES: readonly PaginationExampleProps[] = [
  {
    api: copy.numberedApi,
    kind: 'numbered',
    name: copy.numberedName,
    span: 'full',
  },
  {
    api: copy.minimalApi,
    kind: 'minimal',
    name: copy.minimalName,
    span: 'full',
  },
  {
    api: copy.buttonGroupApi,
    kind: 'buttonGroup',
    name: copy.buttonGroupName,
    span: 'full',
  },
  {
    api: copy.advancedApi,
    kind: 'advanced',
    name: copy.advancedName,
    span: 'full',
  },
  {
    api: copy.dotsApi,
    kind: 'dots',
    name: copy.dotsName,
    span: 'third',
  },
]
