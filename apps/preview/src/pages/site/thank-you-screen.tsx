import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'

import words from '@/copy/thank-you.json'

// The page is made for the browser, see thank-you-screen.web.tsx.
export function ThankYouScreen() {
  return (
    <Text role="heading" style={styles.title}>
      {words.tabTitle}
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
