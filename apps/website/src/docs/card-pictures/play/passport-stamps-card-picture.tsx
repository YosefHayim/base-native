import { StyleSheet } from 'react-native'
import { PassportStamps } from 'touchmade/passport-stamps'

import copy from '@/copy/passport-stamps.json'

export function PassportStampsCardPicture() {
  return (
    <PassportStamps
      stamps={cityStamps}
      style={styles.book}
      title={copy.showcaseBook}
    />
  )
}

const cityStamps = [
  {
    id: 'lisbon',
    place: 'Lisbon',
    region: 'Portugal',
    date: '12 Jun 2026',
    shape: 'circle',
    ink: 'blue',
  },
  {
    id: 'madrid',
    place: 'Madrid',
    region: 'España',
    date: '15 Jun 2026',
    shape: 'box',
    ink: 'red',
  },
  {
    id: 'torino',
    place: 'Torino',
    region: 'Italia',
    date: '22 Jun 2026',
    shape: 'triangle',
    ink: 'green',
  },
] as const

const styles = StyleSheet.create({
  book: {
    width: 200,
    alignSelf: 'center',
  },
})
