import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { SectionHeader } from 'touchmade/section-header'

import copy from '@/copy/section-header.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { BreadRow, findBreads } from '@/examples/layout/section-header-showcase'

const [firstBread, secondBread] = copy.breads
const orderCount = 128

function SearchedHeader() {
  const [searchText, setSearchText] = useState(copy.searchTyped)
  const foundBreads = findBreads(copy.breads, searchText)

  return (
    <SectionHeader
      action={{ label: copy.add, icon: 'plus' }}
      count={copy.breads.length}
      defaultSearchOpen
      description={copy.sectionNote}
      entrance="none"
      foundCount={foundBreads.length}
      onSearchTextChange={setSearchText}
      words={{ search: copy.searchHint }}
      searchText={searchText}
      title={copy.sectionTitle}
    />
  )
}

function RoomyHeader() {
  const [searchText, setSearchText] = useState('')
  // Each letter leaves about a fifth of the orders.
  const foundCount = Math.floor(orderCount / 5 ** searchText.length)

  return (
    <SectionHeader
      action={{ label: copy.ordersAdd, icon: 'plus' }}
      count={orderCount}
      description={copy.ordersNote}
      entrance="none"
      foundCount={foundCount}
      onSearchTextChange={setSearchText}
      words={{ search: copy.ordersSearch }}
      searchText={searchText}
      title={copy.ordersTitle}
    />
  )
}

function ignoreSearch() {}

export function SectionHeaderExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.momentsNote} title={copy.momentsTitle}>
        <ExampleCase line={copy.restLine} name={copy.restName} span="half">
          <SectionHeader
            action={{ label: copy.add, icon: 'plus' }}
            count={copy.breads.length}
            description={copy.sectionNote}
            entrance="none"
            onSearchTextChange={ignoreSearch}
            words={{ search: copy.searchHint }}
            title={copy.sectionTitle}
          />
        </ExampleCase>

        <ExampleCase line={copy.searchLine} name={copy.searchName} span="half">
          <SearchedHeader />
        </ExampleCase>

        <ExampleCase line={copy.foldedLine} name={copy.foldedName} span="half">
          <View style={styles.listPiece}>
            <SectionHeader
              action={{ label: copy.add, icon: 'plus' }}
              count={copy.breads.length}
              description={copy.sectionNote}
              entrance="none"
              folded
              onSearchTextChange={ignoreSearch}
              words={{ search: copy.searchHint }}
              title={copy.sectionTitle}
            />

            <View style={styles.rows}>
              {firstBread != null && <BreadRow bread={firstBread} />}
              {secondBread != null && <BreadRow bread={secondBread} />}
            </View>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <SectionHeader
            description={copy.hoursNote}
            entrance="none"
            title={copy.hoursTitle}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.roomNote} title={copy.roomTitle}>
        <ExampleCase api="onSearchTextChange" name={copy.roomName} span="full">
          <RoomyHeader />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  listPiece: {
    alignSelf: 'stretch',
  },
  // The list has already moved under the header, as after a short scroll.
  rows: {
    marginTop: -30,
    zIndex: -1,
  },
})
