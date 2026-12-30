import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { type PeekSource, SourcePeek } from 'touchmade/source-peek'

import copy from '@/copy/source-peek.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const nightdesk = copy.sources.slice(0, 1)
const laterSources = copy.sources.slice(1)

export function SourcePeekShowcase() {
  const [openedTitle, setOpenedTitle] = useState('')

  function rememberOpened(source: PeekSource) {
    setOpenedTitle(source.title)
  }

  let note = copy.showcaseNote

  if (openedTitle != '') {
    note = `${copy.showcaseOpened} “${openedTitle}”`
  }

  return (
    <ShowcaseSheet>
      <Text style={styles.question}>{copy.showcaseQuestion}</Text>

      <Text style={styles.answer}>
        {copy.showcaseLoss}
        <SourcePeek
          label="1"
          onSourcePress={rememberOpened}
          sources={nightdesk}
        />
        {copy.showcaseHalf}
        <SourcePeek
          label="2–3"
          onSourcePress={rememberOpened}
          sources={laterSources}
        />
        {copy.showcaseHabit}
        <SourcePeek
          label="1–3"
          onSourcePress={rememberOpened}
          sources={copy.sources}
        />
      </Text>

      <View style={styles.foot}>
        <Text accessibilityLiveRegion="polite" style={styles.note}>
          {note}
        </Text>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  question: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 26,
  },
  answer: {
    color: design.foreground,
    fontSize: 16,
    lineHeight: 26,
  },
  foot: {
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
