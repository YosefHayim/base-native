import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { TiltCard, TiltLayer } from 'touchmade/tilt-card'

import copy from '@/copy/tilt-card.json'

export function TiltCardCardPicture() {
  return (
    <View style={styles.turned}>
      <TiltCard radius={14} style={styles.outside}>
        <View style={styles.card}>
          <TiltLayer depth={50}>
            <Text style={styles.title}>{copy.sampleTitle}</Text>
          </TiltLayer>
          <TiltLayer depth={25}>
            <Text style={styles.line}>{copy.sampleLine}</Text>
          </TiltLayer>
        </View>
      </TiltCard>
    </View>
  )
}

const styles = StyleSheet.create({
  // Leans a little already, so a still picture shows what it does.
  turned: {
    transform: [
      { perspective: 500 },
      { rotateX: '10deg' },
      { rotateY: '-16deg' },
    ],
  },
  outside: {
    width: 176,
    height: 108,
  },
  card: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: design.primary,
  },
  title: {
    color: design.primaryForeground,
    fontSize: 18,
    fontWeight: '600',
  },
  line: {
    color: design.primaryForeground,
    fontSize: 13,
    opacity: 0.75,
  },
})
