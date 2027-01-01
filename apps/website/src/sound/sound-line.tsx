import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/sound.json'

import type { SoundProblem } from './sound-player'

interface SoundLineProps {
  line: string
  problem: SoundProblem | null
}

// The line below a title, such as the band. When the sound can't play, the
// reason takes its place, so nothing around it moves.
export function SoundLine({ line, problem }: SoundLineProps) {
  if (problem == null) {
    return (
      <Text numberOfLines={1} style={styles.line}>
        {line}
      </Text>
    )
  }

  return (
    <Text numberOfLines={1} role="alert" style={styles.line}>
      {copy[problem]}
    </Text>
  )
}

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
