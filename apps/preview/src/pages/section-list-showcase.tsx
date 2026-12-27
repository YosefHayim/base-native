import { design } from 'base-native/design'
import {
  type ListRow,
  type ListSection,
  SectionList,
} from 'base-native/section-list'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/section-list.json'
import { docsColors } from '@/docs/docs-colors'

const ALPHABET = Array.from(copy.alphabet)

export function SectionListShowcase() {
  const [chosenSinger, setChosenSinger] = useState<ListRow | null>(null)

  return (
    <View style={looks.sheet}>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text accessibilityLiveRegion="polite" style={looks.line}>
          {writeChosenSinger(chosenSinger)}
        </Text>
      </View>

      <SectionList
        entrance="none"
        indexLetters={ALPHABET}
        sections={singersByLetter}
        style={looks.list}
        onRowPress={setChosenSinger}
      />
    </View>
  )
}

function writeChosenSinger(singer: ListRow | null): string {
  if (singer == null) {
    return copy.showcaseNobody
  }

  return `${singer.title}, ${singer.description}`
}

function describeLetterSection(letter: string): ListSection {
  const singers = copy.singers.filter(function beginsWithLetter(singer) {
    return singer.title.startsWith(letter)
  })

  return { id: letter, title: letter, rows: singers }
}

export const singersByLetter = ALPHABET.map(describeLetterSection)

const looks = StyleSheet.create({
  sheet: {
    width: '100%',
    maxWidth: 340,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  heading: {
    gap: 2,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  list: {
    height: 400,
  },
})
