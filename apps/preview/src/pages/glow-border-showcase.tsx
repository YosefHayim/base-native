import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { useDesign } from 'touchmade/design-provider'
import { GlowBorder } from 'touchmade/glow-border'
import { InputGroup, InputGroupInput } from 'touchmade/input-group'

import copy from '@/copy/glow-border.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

type Step = 'asking' | 'looking' | 'answered'

export function GlowBorderShowcase() {
  const { radiusMedium } = useDesign()
  const [question, setQuestion] = useState(copy.showcaseQuestion)
  const [step, setStep] = useState<Step>('asking')

  useEffect(
    function lookForAnswer() {
      if (step != 'looking') {
        return
      }

      const looking = setTimeout(function showAnswer() {
        setStep('answered')
      }, LOOKING_MILLISECONDS)

      return function stopLooking() {
        clearTimeout(looking)
      }
    },
    [step],
  )

  function ask() {
    setStep('looking')
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <View style={looks.asking}>
        <GlowBorder active={step == 'looking'} radius={radiusMedium}>
          <InputGroup entrance="none">
            <InputGroupInput
              label={copy.showcaseField}
              onChangeText={setQuestion}
              placeholder={copy.showcaseField}
              value={question}
            />
          </InputGroup>
        </GlowBorder>

        <Button
          disabled={step == 'looking' || question.trim() == ''}
          entrance="none"
          label={copy.showcaseAsk}
          onPress={ask}
        />
      </View>

      <View accessibilityLiveRegion="polite" style={looks.answer}>
        {step == 'asking' && (
          <Text style={looks.line}>{copy.showcaseWaiting}</Text>
        )}

        {step == 'looking' && (
          <Text style={looks.line}>{copy.showcaseLooking}</Text>
        )}

        {step == 'answered' && (
          <>
            <Text style={looks.answerText}>{copy.showcaseAnswer}</Text>
            <Text style={looks.line}>{copy.showcaseSource}</Text>
          </>
        )}
      </View>
    </ShowcaseSheet>
  )
}

const LOOKING_MILLISECONDS = 4400

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  asking: {
    gap: 12,
  },
  answer: {
    minHeight: 100,
    gap: 8,
  },
  answerText: {
    color: design.foreground,
    fontSize: 16,
    lineHeight: 24,
  },
})
