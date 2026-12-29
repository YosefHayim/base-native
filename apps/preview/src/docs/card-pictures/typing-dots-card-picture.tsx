import { StyleSheet } from 'react-native'
import { TypingDots } from 'touchmade/typing-dots'

import { giveFace } from '../example-people'

const WRITERS = [{ name: 'Noa' }, { name: 'Daan' }].map(giveFace)

export function TypingDotsCardPicture() {
  return <TypingDots people={WRITERS} style={looks.middle} />
}

const looks = StyleSheet.create({
  middle: {
    alignSelf: 'center',
  },
})
