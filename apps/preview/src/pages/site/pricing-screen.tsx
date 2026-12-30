import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'

import words from '@/copy/pricing.json'
import { screenCount } from '@/pricing/booking-app/screens'

// The whole page is made for the browser, see pricing-screen.web.tsx. The
// preview app on a phone only says what it is about.
export function PricingScreen() {
  return (
    <Text role="heading" style={styles.title}>
      {words.claim.replace('{count}', String(screenCount))}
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
