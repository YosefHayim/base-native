import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Glass } from 'touchmade/glass'

import copy from '@/copy/glass.json'
import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

export function GlassCardPicture() {
  return (
    <View style={styles.picture}>
      <View style={styles.behind}>
        <MadeiraPicture place="peaks" />
      </View>
      <Glass style={styles.card}>
        <Text style={styles.title}>{copy.sampleTitle}</Text>
        <Text style={styles.line}>{copy.sampleLine}</Text>
      </Glass>
    </View>
  )
}

const styles = StyleSheet.create({
  picture: {
    width: 200,
    height: 140,
    justifyContent: 'flex-end',
    alignSelf: 'center',
    overflow: 'hidden',
    borderRadius: 16,
    borderCurve: 'continuous',
  },
  behind: {
    ...StyleSheet.absoluteFill,
  },
  card: {
    gap: 2,
    margin: 10,
    paddingVertical: 10,
  },
  title: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  line: {
    color: design.foreground,
    fontSize: 13,
  },
})
