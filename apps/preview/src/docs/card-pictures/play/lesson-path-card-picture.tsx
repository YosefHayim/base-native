import { StyleSheet } from 'react-native'
import { LessonPath } from 'touchmade/lesson-path'

import copy from '@/copy/lesson-path.json'
import { sampleSteps } from '@/examples/play/lesson-path-steps'

export function LessonPathCardPicture() {
  return (
    <LessonPath
      doneCount={1}
      label={copy.sampleLabel}
      words={{ start: '' }}
      steps={sampleSteps}
      style={styles.path}
    />
  )
}

const styles = StyleSheet.create({
  path: {
    width: 210,
    alignSelf: 'center',
  },
})
