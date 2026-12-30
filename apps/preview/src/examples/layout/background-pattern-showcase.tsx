import { useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import {
  BackgroundPattern,
  type BackgroundPatternVariant,
} from 'touchmade/background-pattern'
import { Button, type ButtonVariant } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/background-pattern.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

interface Paper {
  kind: BackgroundPatternVariant
  label: string
}

const PAGE_HEIGHT = 144
const PAGE_BORDER = 1

const PAPERS: readonly Paper[] = [
  { kind: 'grid', label: copy.showcaseGrid },
  { kind: 'dots', label: copy.showcaseDots },
  { kind: 'circles', label: copy.showcaseCircles },
]

export function BackgroundPatternShowcase() {
  const [chosenKind, setChosenKind] = useState<BackgroundPatternVariant>('dots')

  const [pageWidth, setPageWidth] = useState(0)

  function rememberPageWidth(event: LayoutChangeEvent) {
    const borderlessWidth = event.nativeEvent.layout.width - PAGE_BORDER * 2

    // A hidden page has no width at all.
    setPageWidth(Math.max(0, borderlessWidth))
  }

  function showPaperButton(paper: Paper) {
    function choosePaper() {
      setChosenKind(paper.kind)
    }

    return (
      <Button
        key={paper.kind}
        label={paper.label}
        onPress={choosePaper}
        size="sm"
        variant={pickVariant(paper.kind == chosenKind)}
      />
    )
  }

  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <View onLayout={rememberPageWidth} style={styles.page}>
        <BackgroundPattern
          entrance="none"
          height={PAGE_HEIGHT}
          variant={chosenKind}
          width={pageWidth}
        />
      </View>

      <View style={styles.papers}>{PAPERS.map(showPaperButton)}</View>
    </ShowcaseSheet>
  )
}

function pickVariant(isChosen: boolean): ButtonVariant {
  if (isChosen) {
    return 'primary'
  }

  return 'outline'
}

const styles = StyleSheet.create({
  page: {
    height: PAGE_HEIGHT + PAGE_BORDER * 2,
    overflow: 'hidden',
    borderWidth: PAGE_BORDER,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
  },
  papers: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
})
