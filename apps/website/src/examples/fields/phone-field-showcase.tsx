import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { PhoneField } from 'touchmade/phone-field'

import copy from '@/copy/phone-field.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
        <View style={styles.heading}>
          <ShowcaseTitle>{copy.showcaseSentTitle}</ShowcaseTitle>
          <Text style={styles.note}>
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
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.note}>{copy.showcaseNote}</Text>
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

const styles = StyleSheet.create({
  heading: {
    gap: 6,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
