import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Envelope } from 'touchmade/envelope'

import copy from '@/copy/envelope.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

type Answer = 'yes' | 'no'

interface AnswerProps {
  answer: Answer | null
  onAnswer: (answer: Answer | null) => void
}

export function EnvelopeShowcase() {
  const [answer, setAnswer] = useState<Answer | null>(null)

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.sender}>{copy.showcaseSender}</Text>
        <Text style={styles.line}>{copy.showcaseDelivered}</Text>
      </View>

      <Envelope
        words={{ putBack: copy.showcaseClose }}
        label={copy.showcaseOpen}
        sealLetter={copy.showcaseSealLetter}
      >
        <View style={styles.letter}>
          <Text style={styles.line}>{copy.showcaseGreeting}</Text>
          <Text style={styles.title}>{copy.showcaseTitle}</Text>
          <Text style={styles.date}>{copy.showcaseDate}</Text>
          <Text style={styles.place}>{copy.showcasePlace}</Text>

          <AnswerButtons answer={answer} onAnswer={setAnswer} />
        </View>
      </Envelope>

      <Text
        accessibilityLiveRegion="polite"
        style={[styles.line, styles.status]}
      >
        {pickStatus(answer)}
      </Text>
    </ShowcaseSheet>
  )
}

function AnswerButtons({ answer, onAnswer }: AnswerProps) {
  function sayYes() {
    onAnswer('yes')
  }

  function sayNo() {
    onAnswer('no')
  }

  function askAgain() {
    onAnswer(null)
  }

  if (answer == null) {
    return (
      <View style={styles.answers}>
        <Button
          entrance="none"
          label={copy.showcaseYes}
          onPress={sayYes}
          size="sm"
        />
        <Button
          entrance="none"
          label={copy.showcaseNo}
          onPress={sayNo}
          size="sm"
          variant="ghost"
        />
      </View>
    )
  }

  return (
    <View style={styles.answers}>
      <Text style={styles.chosen}>{pickAnswerWords(answer)}</Text>
      <Button
        entrance="none"
        label={copy.showcaseChange}
        onPress={askAgain}
        size="sm"
        variant="ghost"
      />
    </View>
  )
}

function pickAnswerWords(answer: Answer): string {
  switch (answer) {
    case 'yes':
      return copy.showcaseYes

    case 'no':
      return copy.showcaseNo
  }
}

function pickStatus(answer: Answer | null): string {
  switch (answer) {
    case 'yes':
      return copy.showcaseYesAnswer

    case 'no':
      return copy.showcaseNoAnswer

    case null:
      return copy.showcaseWaiting
  }
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  sender: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  status: {
    textAlign: 'center',
  },
  letter: {
    alignItems: 'flex-start',
  },
  title: {
    marginTop: 2,
    color: design.foreground,
    fontFamily: 'Georgia',
    fontSize: 27,
    letterSpacing: -0.6,
    lineHeight: 32,
  },
  date: {
    marginTop: 14,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  place: {
    marginTop: 4,
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  answers: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 20,
  },
  chosen: {
    color: design.primaryInk,
    fontSize: 14,
    fontWeight: '600',
  },
})
