import { TypingDots } from 'base-native/typing-dots'
import { StyleSheet } from 'react-native'

const WRITERS = [{ name: 'Noa' }, { name: 'Daan' }]

export function TypingDotsSample() {
  return <TypingDots people={WRITERS} style={looks.middle} />
}

const looks = StyleSheet.create({
  middle: {
    alignSelf: 'center',
  },
})
