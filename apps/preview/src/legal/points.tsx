import { View } from 'react-native'

import { LegalPoint } from './point'

export interface NamedText {
  name: string
  text: string
}

export function LegalPoints({ points }: { points: readonly NamedText[] }) {
  return (
    <View role="list">
      {points.map(function showPoint({ name, text }) {
        return <LegalPoint key={name} name={name} text={text} />
      })}
    </View>
  )
}
