import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { LessonPath } from 'touchmade/lesson-path'

import copy from '@/copy/lesson-path.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import { musicSteps } from '@/examples/play/lesson-path-steps'

export function LessonPathShowcase() {
  const [doneCount, setDoneCount] = useState(2)
  const nextStep = musicSteps[doneCount]

  function finishStep(id: string) {
    if (id == nextStep?.id) {
      setDoneCount(doneCount + 1)
    }
  }

  function walkAgain() {
    setDoneCount(0)
  }

  let progressWords = `${doneCount} ${copy.showcaseOf} ${musicSteps.length} ${copy.showcaseDone}`

  if (nextStep == null) {
    progressWords = copy.showcaseEnd
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.note}>{progressWords}</Text>
      </View>

      <LessonPath
        doneCount={doneCount}
        label={copy.showcaseTitle}
        onStepPress={finishStep}
        steps={musicSteps}
      />

      <Button
        disabled={doneCount == 0}
        entrance="none"
        label={copy.showcaseAgain}
        onPress={walkAgain}
        size="sm"
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
