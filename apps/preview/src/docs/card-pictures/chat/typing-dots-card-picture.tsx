import { StyleSheet } from 'react-native'
import { TypingDots } from 'touchmade/typing-dots'

import { giveFace } from '@/docs/example-apps/example-people'

const WRITERS = [{ name: 'Noa' }, { name: 'Daan' }].map(giveFace)

export function TypingDotsCardPicture() {
  return <TypingDots people={WRITERS} style={styles.middle} />
}

const styles = StyleSheet.create({
  middle: {
    alignSelf: 'center',
  },
})
