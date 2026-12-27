import { StyleSheet } from 'react-native'
import { TypingDots } from 'touchmade/typing-dots'

const WRITERS = [{ name: 'Noa' }, { name: 'Daan' }]

export function TypingDotsSample() {
  return <TypingDots people={WRITERS} style={looks.middle} />
}

const looks = StyleSheet.create({
  middle: {
    alignSelf: 'center',
  },
})
