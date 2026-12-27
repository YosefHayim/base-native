import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { FlipCard } from 'base-native/flip-card'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/flip-card.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
        <Text style={looks.title}>{copy.showcaseTitle}</Text>

        <View style={looks.result}>
          <Text style={looks.score}>
            {`${knownCount} ${copy.showcaseOf} ${words.length}`}
          </Text>
          <Text style={looks.line}>{copy.showcaseKnownLine}</Text>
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
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>
          {`${wordIndex + 1} ${copy.showcaseOf} ${words.length}`}
        </Text>
      </View>

      <FlipCard
        back={
          <View style={looks.side}>
            <Text style={looks.word}>{shownWord.meaning}</Text>
            <Text style={looks.sentence}>{shownWord.sentence}</Text>
          </View>
        }
        flipped={isMeaningShown}
        front={
          <View style={looks.side}>
            <Text style={looks.word}>{shownWord.word}</Text>
          </View>
        }
        key={shownWord.word}
        onFlippedChange={setIsMeaningShown}
        turnLabel={copy.showMeaning}
        turnBackLabel={copy.showWord}
        style={looks.card}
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
      <View style={looks.answers}>
        <Text style={[looks.line, looks.hint]}>{copy.showcaseHint}</Text>
      </View>
    )
  }

  return (
    <View style={looks.answers}>
      <View style={looks.answer}>
        <Button
          entrance="none"
          label={copy.showcaseAgain}
          onPress={onNotYet}
          variant="outline"
        />
      </View>
      <View style={looks.answer}>
        <Button entrance="none" label={copy.showcaseKnown} onPress={onKnown} />
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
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
