import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/calendar.json'
import { firstStay } from '@/home/first-stay'
import { StayScreen } from '@/home/stay-screen'

export function CalendarShowcase() {
  const [stay, setStay] = useState(firstStay)

  function ignoreHover() {}

  return (
    <View style={looks.showcase}>
      <StayScreen
        markedFile={null}
        stay={stay}
        onFileHover={ignoreHover}
        onStayChange={setStay}
      />
      <Text style={looks.hint}>{copy.showcaseHint}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  showcase: {
    alignItems: 'center',
    gap: 16,
    width: '100%',
  },
  hint: {
    color: theme.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
})
