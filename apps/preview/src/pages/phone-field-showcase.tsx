import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { PhoneField } from 'base-native/phone-field'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/phone-field.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const SHORTEST_NUMBER = 9

export function PhoneFieldShowcase() {
  const [mobileNumber, setMobileNumber] = useState('')
  const [isSent, setIsSent] = useState(false)

  function sendCode() {
    setIsSent(true)
  }

  function startAgain() {
    setIsSent(false)
  }

  if (isSent) {
    return (
      <ShowcaseSheet view="sent">
        <View style={looks.heading}>
          <Text style={looks.title}>{copy.showcaseSentTitle}</Text>
          <Text style={looks.note}>
            {`${copy.showcaseSentTo} ${mobileNumber}`}
          </Text>
        </View>
        <Button
          entrance="none"
          label={copy.showcaseAgain}
          variant="outline"
          onPress={startAgain}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet view="typing">
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.note}>{copy.showcaseNote}</Text>
      </View>
      <PhoneField
        entrance="none"
        label={copy.showcaseLabel}
        value={mobileNumber}
        onValueChange={setMobileNumber}
      />
      <Button
        disabled={mobileNumber.length < SHORTEST_NUMBER}
        entrance="none"
        label={copy.showcaseSend}
        onPress={sendCode}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 6,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
