import { PaginationDots, PaginationNumbered } from 'base-native/pagination'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/pagination.json'

const numberedPageLabels: readonly string[] = [
  copy.pageOne,
  copy.pageTwo,
  copy.pageThree,
  copy.pageTen,
]

const dotPages = [
  { caption: copy.firstPageCaption, label: copy.pageOne },
  { caption: copy.secondPageCaption, label: copy.pageTwo },
  { caption: copy.thirdPageCaption, label: copy.pageThree },
  { caption: copy.fourthPageCaption, label: copy.pageFour },
]

export function PaginationPreview() {
  const [currentPage, setCurrentPage] = useState(copy.pageOne)

  function pickPage(pageLabel: string) {
    setCurrentPage(pageLabel)
  }

  return (
    <View style={looks.stack}>
      <PaginationNumbered
        currentLabel={copy.pageOne}
        isFramed={false}
        nextLabel={copy.next}
        pageLabels={numberedPageLabels}
        previousLabel={copy.previous}
        showsBreak={true}
        style={looks.bar}
      />

      <PaginationDots
        currentLabel={currentPage}
        onPickPage={pickPage}
        pages={dotPages}
        style={looks.bar}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    gap: theme.dialogGap,
  },
  bar: {
    alignSelf: 'stretch',
  },
})
