import { StyleSheet } from 'react-native'
import { type ThinkingStep, ThinkingTrail } from 'touchmade/thinking-trail'

import copy from '@/copy/thinking-trail.json'

const steps: readonly ThinkingStep[] = [
  { id: 'search', kind: 'search', title: copy.sampleSearch, state: 'done' },
  { id: 'read', kind: 'read', title: copy.sampleRead, state: 'done' },
  { id: 'compare', kind: 'think', title: copy.sampleRun, state: 'running' },
]

export function ThinkingTrailCardPicture() {
  return <ThinkingTrail steps={steps} style={styles.trail} />
}

const styles = StyleSheet.create({
  trail: {
    width: 160,
    alignSelf: 'center',
  },
})
