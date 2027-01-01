import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { type ConfidencePart, ConfidenceText } from 'touchmade/confidence-text'
import { design } from 'touchmade/design'

import copy from '@/copy/confidence-text.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const noticePartIndex = 1

const firstAnswer: ConfidencePart[] = [
  { text: copy.showcaseStart },
  { ...copy.showcaseNotice, confidence: 'unsure' },
  { text: copy.showcaseMiddle },
  { ...copy.showcasePainting, confidence: 'guess' },
  { text: copy.end },
]

export function ConfidenceTextShowcase() {
  const [answer, setAnswer] = useState(firstAnswer)
  const [openPart, setOpenPart] = useState<number | null>(null)

  function checkPart(partIndex: number) {
    const checkedPart = pickCheckedPart(partIndex)

    setAnswer(answer.with(partIndex, checkedPart))
  }

  function startAgain() {
    setOpenPart(null)
    setAnswer(firstAnswer)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.quiet}>{copy.showcaseTitle}</Text>
        <Text style={styles.question}>{copy.showcaseQuestion}</Text>
      </View>

      <ConfidenceText
        onCheck={checkPart}
        onOpenPartChange={setOpenPart}
        openPart={openPart}
        parts={answer}
      />

      <View style={styles.footer}>
        <Text style={[styles.quiet, styles.source]}>{copy.showcaseSource}</Text>

        {answer != firstAnswer && (
          <Button
            entrance="none"
            label={copy.showcaseRestart}
            onPress={startAgain}
            size="xs"
            style={styles.restart}
            variant="ghost"
          />
        )}
      </View>
    </ShowcaseSheet>
  )
}

function pickCheckedPart(partIndex: number): ConfidencePart {
  if (partIndex == noticePartIndex) {
    return { ...copy.showcaseNoticeChecked, confidence: 'likely' }
  }

  return { ...copy.showcasePaintingChecked, confidence: 'likely' }
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  question: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 26,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  footer: {
    minHeight: 41,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: -8,
    marginBottom: -8,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: design.border,
  },
  source: {
    flexShrink: 1,
  },
  // The words of a ghost button end at the edge of the sheet, not its plate.
  restart: {
    marginEnd: -8,
  },
})
