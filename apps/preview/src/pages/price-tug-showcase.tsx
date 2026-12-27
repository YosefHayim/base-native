import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { PriceTug } from 'base-native/price-tug'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/price-tug.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface AnswerProps {
  price: number
  isSent: boolean
  onSend: () => void
  onChange: () => void
}

const words = copy.showcase

export function PriceTugShowcase() {
  const [price, setPrice] = useState(385)
  const [isSent, setIsSent] = useState(false)

  function sendOffer() {
    setIsSent(true)
  }

  function changeOffer() {
    setIsSent(false)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{words.item}</Text>
        <Text style={looks.line}>{words.seller}</Text>
      </View>

      <PriceTug
        currency="€"
        disabled={isSent}
        label={copy.offerLabel}
        likelyFrom={375}
        likelyLabel={words.likely}
        likelyTo={395}
        onValueChange={setPrice}
        theirPrice={420}
        value={price}
        yourLabel={words.you}
        yourPrice={340}
      />

      <Answer
        isSent={isSent}
        onChange={changeOffer}
        onSend={sendOffer}
        price={price}
      />
    </ShowcaseSheet>
  )
}

function Answer({ price, isSent, onSend, onChange }: AnswerProps) {
  if (isSent) {
    return (
      <View style={looks.answer}>
        <Button
          entrance="none"
          label={words.change}
          onPress={onChange}
          variant="outline"
        />
        <Text accessibilityLiveRegion="polite" style={looks.note}>
          {`${words.sent}. ${words.sentNote}`}
        </Text>
      </View>
    )
  }

  return (
    <View style={looks.answer}>
      <Button
        entrance="none"
        label={`${words.send} €${price}`}
        onPress={onSend}
      />
      <Text style={looks.note}>{words.sentNote}</Text>
    </View>
  )
}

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
    fontSize: 13,
    lineHeight: 18,
  },
  answer: {
    gap: 12,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
})
