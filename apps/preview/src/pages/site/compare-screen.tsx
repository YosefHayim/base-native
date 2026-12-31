import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'

import words from '@/compare/words.json'

// The whole page is made for the browser, see compare-screen.web.tsx. The
// preview app on a phone only says what it is about.
export function CompareScreen() {
  return (
    <Text role="heading" style={styles.title}>
      {words.hero.title}
    </Text>
  )
}

const styles = StyleSheet.create({
  title: {
    padding: 24,
    color: design.foreground,
    fontSize: 34,
    fontWeight: '600',
  },
})
