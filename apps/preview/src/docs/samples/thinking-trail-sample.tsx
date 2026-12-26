import { type ThinkingStep, ThinkingTrail } from 'base-native/thinking-trail'
import { StyleSheet } from 'react-native'

import copy from '@/copy/thinking-trail.json'

const steps: readonly ThinkingStep[] = [
  { id: 'search', kind: 'search', title: copy.sampleSearch, state: 'done' },
  { id: 'read', kind: 'read', title: copy.sampleRead, state: 'done' },
  { id: 'compare', kind: 'think', title: copy.sampleRun, state: 'running' },
]

export function ThinkingTrailSample() {
  return <ThinkingTrail steps={steps} style={looks.trail} />
}

const looks = StyleSheet.create({
  trail: {
    width: 160,
    alignSelf: 'center',
  },
})
