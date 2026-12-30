import { StyleSheet, View } from 'react-native'

import { type LineSignProps, listStrokes } from './line-sign-strokes'

// A sign made of straight lines. On a phone each line is a thin view that is
// turned, so it needs no drawing library.
export function LineSign(sign: LineSignProps) {
  const strokes = listStrokes(sign)

  return (
    <View
      aria-hidden={true}
      style={[styles.neverMirrored, { width: sign.size, height: sign.size }]}
    >
      {strokes.map(function drawStroke({ key, look }) {
        return <View key={key} style={look} />
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  // Right to left would move the lines and not turn them.
  neverMirrored: {
    direction: 'ltr',
  },
})
