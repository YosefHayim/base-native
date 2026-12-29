import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Glass } from 'touchmade/glass'

import copy from '@/copy/glass.json'
import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

export function GlassCardPicture() {
  return (
    <View style={looks.picture}>
      <View style={looks.behind}>
        <MadeiraPicture place="peaks" />
      </View>
      <Glass style={looks.card}>
        <Text style={looks.title}>{copy.sampleTitle}</Text>
        <Text style={looks.line}>{copy.sampleLine}</Text>
      </Glass>
    </View>
  )
}

const looks = StyleSheet.create({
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
