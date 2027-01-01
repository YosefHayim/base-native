import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { FlipCard } from 'touchmade/flip-card'

import copy from '@/copy/flip-card.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function FlipCardShowcase() {
  const [wordIndex, setWordIndex] = useState(0)
  const [knownCount, setKnownCount] = useState(0)
  const [isMeaningShown, setIsMeaningShown] = useState(false)

  const words = copy.showcaseWords
  const shownWord = words[wordIndex]

  function showNextWord() {
    setIsMeaningShown(false)
    setWordIndex(wordIndex + 1)
  }

  function rememberWord() {
    setKnownCount(knownCount + 1)
    showNextWord()
  }

  function startAgain() {
    setKnownCount(0)
    setWordIndex(0)
  }

  if (shownWord == null) {
    return (
      <ShowcaseSheet>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

        <View style={styles.result}>
          <Text style={styles.score}>
            {`${knownCount} ${copy.showcaseOf} ${words.length}`}
          </Text>
          <Text style={styles.line}>{copy.showcaseKnownLine}</Text>
        </View>

        <Button
          entrance="none"
          label={copy.showcaseRestart}
          onPress={startAgain}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>
          {`${wordIndex + 1} ${copy.showcaseOf} ${words.length}`}
        </Text>
      </View>

      <FlipCard
        back={
          <View style={styles.side}>
            <Text style={styles.word}>{shownWord.meaning}</Text>
            <Text style={styles.sentence}>{shownWord.sentence}</Text>
          </View>
        }
        flipped={isMeaningShown}
        front={
          <View style={styles.side}>
            <Text style={styles.word}>{shownWord.word}</Text>
          </View>
        }
        key={shownWord.word}
        onFlippedChange={setIsMeaningShown}
        words={{ showBack: copy.showMeaning, showFront: copy.showWord }}
        style={styles.card}
      />

      <Answers
        isMeaningShown={isMeaningShown}
        onKnown={rememberWord}
        onNotYet={showNextWord}
      />
    </ShowcaseSheet>
  )
}

interface AnswersProps {
  isMeaningShown: boolean
  onKnown: () => void
  onNotYet: () => void
}

function Answers({ isMeaningShown, onKnown, onNotYet }: AnswersProps) {
  if (isMeaningShown == false) {
    return (
      <View style={styles.answers}>
        <Text style={[styles.line, styles.hint]}>{copy.showcaseHint}</Text>
      </View>
    )
  }

  return (
    <View style={styles.answers}>
      <View style={styles.answer}>
        <Button
          entrance="none"
          label={copy.showcaseAgain}
          onPress={onNotYet}
          variant="outline"
        />
      </View>
      <View style={styles.answer}>
        <Button entrance="none" label={copy.showcaseKnown} onPress={onKnown} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  card: {
    minHeight: 200,
  },
  side: {
    alignItems: 'center',
    gap: 8,
  },
  word: {
    color: design.foreground,
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  sentence: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  answers: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  answer: {
    flex: 1,
  },
  hint: {
    flex: 1,
    textAlign: 'center',
  },
  result: {
    minHeight: 200,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  score: {
    color: design.foreground,
    fontSize: 40,
    fontWeight: '600',
    letterSpacing: -1,
  },
})
