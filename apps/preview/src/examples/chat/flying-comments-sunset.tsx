import { StyleSheet, View } from 'react-native'

import { ScenePicture } from '@/examples/media/photo-grid-scenes'

interface SunsetProps {
  height: number
}

export function Sunset({ height }: SunsetProps) {
  return (
    <View style={[looks.picture, { height }]}>
      <ScenePicture light="golden" mirrored={false} scene="lake" />
    </View>
  )
}

const looks = StyleSheet.create({
  picture: {
    width: '100%',
    overflow: 'hidden',
  },
})
