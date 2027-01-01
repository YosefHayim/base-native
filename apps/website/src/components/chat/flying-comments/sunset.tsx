import { StyleSheet, View } from 'react-native'

import { ScenePicture } from '@/components/media/photo-grid/scenes'

interface SunsetProps {
  height: number
}

export function Sunset({ height }: SunsetProps) {
  return (
    <View style={[styles.picture, { height }]}>
      <ScenePicture light="golden" mirrored={false} scene="lake" />
    </View>
  )
}

const styles = StyleSheet.create({
  picture: {
    width: '100%',
    overflow: 'hidden',
  },
})
