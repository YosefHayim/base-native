import { LessonPath } from 'base-native/lesson-path'
import { StyleSheet } from 'react-native'

import copy from '@/copy/lesson-path.json'
import { sampleSteps } from '@/pages/lesson-path-steps'

export function LessonPathSample() {
  return (
    <LessonPath
      doneCount={1}
      label={copy.sampleLabel}
      startLabel=""
      steps={sampleSteps}
      style={looks.path}
    />
  )
}

const looks = StyleSheet.create({
  path: {
    width: 210,
    alignSelf: 'center',
  },
})
