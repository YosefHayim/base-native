import { useState } from 'react'
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'
import { design } from 'touchmade/design'
import { SectionHeader } from 'touchmade/section-header'
import { Text } from 'touchmade/text'

import copy from '@/copy/section-header.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

type Bread = (typeof copy.breads)[number]

export function SectionHeaderShowcase() {
  const [breads, setBreads] = useState(copy.breads)
  const [searchText, setSearchText] = useState('')
  const [isFolded, setIsFolded] = useState(false)
  const foundBreads = findBreads(breads, searchText)

  function foldWhileScrolling(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setIsFolded(event.nativeEvent.contentOffset.y > foldsAfter)
  }

  function addBread() {
    const isAdded = breads.includes(copy.newBread)

    if (isAdded) {
      setBreads(copy.breads)
      return
    }

    setBreads([copy.newBread, ...breads])
  }

  return (
    <ShowcaseSheet>
      <ScrollView
        onScroll={foldWhileScrolling}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
        style={looks.screen}
      >
        <SectionHeader
          action={{ label: copy.add, icon: 'plus', onPress: addBread }}
          count={breads.length}
          description={copy.sectionNote}
          entrance="none"
          folded={isFolded}
          foundCount={foundBreads.length}
          onSearchTextChange={setSearchText}
          searchHint={copy.searchHint}
          searchText={searchText}
          style={looks.header}
          title={copy.sectionTitle}
        />

        <View style={looks.list}>
          {foundBreads.map(function toRow(bread) {
            return <BreadRow bread={bread} key={bread.name} />
          })}

          {foundBreads.length == 0 && (
            <Text style={looks.empty}>{copy.nothingFound}</Text>
          )}
        </View>
      </ScrollView>
    </ShowcaseSheet>
  )
}

export function BreadRow({ bread }: { bread: Bread }) {
  return (
    <View style={looks.row}>
      <View style={looks.words}>
        <Text numberOfLines={1} style={looks.name}>
          {bread.name}
        </Text>
        <Text style={looks.left}>{bread.left}</Text>
      </View>

      <Text style={looks.price}>{bread.price}</Text>
    </View>
  )
}

export function findBreads(breads: readonly Bread[], searchText: string) {
  const wantedWords = searchText.trim().toLowerCase()

  return breads.filter(function matchesSearch(bread) {
    return bread.name.toLowerCase().includes(wantedWords)
  })
}

const foldsAfter = 8

const looks = StyleSheet.create({
  screen: {
    height: 384,
    marginHorizontal: -16,
    marginVertical: -8,
  },
  header: {
    paddingHorizontal: 16,
  },
  list: {
    // The list keeps its height while a search makes it shorter.
    minHeight: 324,
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  words: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 21,
  },
  left: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    lineHeight: 18,
  },
  price: {
    color: design.foreground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  empty: {
    paddingTop: 48,
    color: design.mutedForeground,
    fontSize: 14,
    textAlign: 'center',
  },
})
