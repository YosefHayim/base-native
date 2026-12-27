import { design } from 'base-native/design'
import { Entrance } from 'base-native/entrance'
import { FloatingButton } from 'base-native/floating-button'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/floating-button.json'
import { docsColors } from '@/docs/docs-colors'

type Answer = 'open' | 'coming' | 'away'

export function FloatingButtonShowcase() {
  const [answer, setAnswer] = useState<Answer>('open')

  function handleAccept() {
    setAnswer('coming')
  }

  function handleDecline() {
    setAnswer('away')
  }

  function handleChange() {
    setAnswer('open')
  }

  return (
    <View style={looks.screen}>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseWhen}</Text>
        <Text style={looks.line}>{copy.showcaseBring}</Text>
      </View>

      <AnswerBar
        answer={answer}
        onAccept={handleAccept}
        onChange={handleChange}
        onDecline={handleDecline}
      />
    </View>
  )
}

interface AnswerBarProps {
  answer: Answer
  onAccept: () => void
  onChange: () => void
  onDecline: () => void
}

function AnswerBar({ answer, onAccept, onChange, onDecline }: AnswerBarProps) {
  if (answer == 'open') {
    return (
      <FloatingButton
        entrance="none"
        label={copy.showcaseAccept}
        secondaryLabel={copy.showcaseDecline}
        onPress={onAccept}
        onSecondaryPress={onDecline}
      />
    )
  }

  return (
    <>
      <Entrance key={answer} preset="fade">
        <Text style={looks.reply}>{readReply(answer)}</Text>
      </Entrance>
      <FloatingButton
        entrance="none"
        label={copy.showcaseChange}
        onPress={onChange}
      />
    </>
  )
}

function readReply(answer: Answer): string {
  if (answer == 'coming') {
    return copy.showcaseComing
  }

  return copy.showcaseAway
}

const looks = StyleSheet.create({
  screen: {
    width: '100%',
    maxWidth: 340,
    height: 300,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  words: {
    gap: 6,
    padding: 24,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  reply: {
    paddingHorizontal: 24,
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
})
