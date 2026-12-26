import {
  PaginationAdvanced,
  PaginationButtonGroup,
  PaginationDots,
  PaginationMinimal,
  PaginationNumbered,
} from 'base-native/pagination'
import { useState } from 'react'
import { StyleSheet, useWindowDimensions } from 'react-native'

import copy from '@/copy/pagination.json'
import {
  SampleBoard,
  SampleCase,
  SampleGroup,
  type SampleSpan,
} from '@/docs/sample-case'

type PaginationKind =
  'numbered' | 'minimal' | 'buttonGroup' | 'advanced' | 'dots'

const MINIMAL_LAST_PAGE = 10

interface PaginationSampleProps {
  api: string
  kind: PaginationKind
  name: string
  span: SampleSpan
}

function NumberedPages() {
  const [currentPage, setCurrentPage] = useState(copy.pageOne)

  function handlePagePress(pageLabel: string) {
    setCurrentPage(pageLabel)
  }

  const viewport = useWindowDimensions()
  let previousLabel = copy.previous
  let nextLabel = copy.next

  // The words do not fit beside the page numbers on a phone.
  if (viewport.width < 480) {
    previousLabel = ''
    nextLabel = ''
  }

  return (
    <PaginationNumbered
      currentLabel={currentPage}
      isFramed={false}
      nextLabel={nextLabel}
      onPickPage={handlePagePress}
      pageLabels={NUMBERED_PAGE_LABELS}
      previousLabel={previousLabel}
      showsBreak={true}
      style={looks.bar}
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
      style={looks.bar}
      onPickPage={handlePagePress}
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
      isFramed={false}
      nextLabel={copy.next}
      onPressNext={goToNextPage}
      onPressPrevious={goToPreviousPage}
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
      onPickPage={setCurrentPage}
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

  if (viewport.width < 480) {
    previousLabel = ''
    nextLabel = ''
  }

  return (
    <PaginationAdvanced
      caption={caption}
      currentLabel={currentPage}
      isCentered={false}
      nextLabel={nextLabel}
      onPickPage={setCurrentPage}
      pageLabels={SHORT_PAGE_LABELS}
      previousLabel={previousLabel}
      showsBreak={false}
      style={looks.wrapping}
    />
  )
}

function PaginationSample({ kind }: PaginationSampleProps) {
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

function showPaginationSample(sample: PaginationSampleProps) {
  return (
    <SampleCase
      api={sample.api}
      key={sample.kind}
      name={sample.name}
      span={sample.span}
    >
      <PaginationSample
        api={sample.api}
        kind={sample.kind}
        name={sample.name}
        span={sample.span}
      />
    </SampleCase>
  )
}

export function PaginationPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.kindsNote} title={copy.kindsTitle}>
        {PAGINATION_SAMPLES.map(showPaginationSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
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

const PAGINATION_SAMPLES: readonly PaginationSampleProps[] = [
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
