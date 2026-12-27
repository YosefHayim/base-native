import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { LessonPath } from 'base-native/lesson-path'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/lesson-path.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'
import { musicSteps } from '@/pages/lesson-path-steps'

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
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.note}>{progressWords}</Text>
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

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
