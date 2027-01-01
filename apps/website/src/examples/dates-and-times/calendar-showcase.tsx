import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/calendar.json'
import { firstStay } from '@/home/first-stay'
import { StayScreen } from '@/home/stay-screen'

export function CalendarShowcase() {
  const [stay, setStay] = useState(firstStay)

  return (
    <View style={styles.showcase}>
      <StayScreen stay={stay} onStayChange={setStay} />
      <Text style={styles.hint}>{copy.showcaseHint}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  showcase: {
    alignItems: 'center',
    gap: 16,
    width: '100%',
  },
  hint: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
})
