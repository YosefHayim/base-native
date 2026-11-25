import { PaginationDots, PaginationNumbered } from 'base-native/pagination'
import { useState } from 'react'
import { StyleSheet } from 'react-native'

import copy from '@/copy/pagination.json'
import {
  SampleBoard,
  SampleCase,
  SampleGroup,
  type SampleSpan,
} from '@/docs/sample-case'

type PaginationKind = 'numbered' | 'dots'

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

  return (
    <PaginationNumbered
      currentLabel={currentPage}
      isFramed={false}
      nextLabel={copy.next}
      onPickPage={handlePagePress}
      pageLabels={NUMBERED_PAGE_LABELS}
      previousLabel={copy.previous}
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

function PaginationSample({ kind }: PaginationSampleProps) {
  const isNumbered = kind == 'numbered'

  if (isNumbered) {
    return <NumberedPages />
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
})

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
    api: copy.dotsApi,
    kind: 'dots',
    name: copy.dotsName,
    span: 'third',
  },
]
