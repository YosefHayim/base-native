import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { DevelopingPhoto } from 'touchmade/developing-photo'

import copy from '@/copy/developing-photo.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import { LighthousePicture } from '@/examples/play/developing-photo-lighthouse'

export function DevelopingPhotoShowcase() {
  const [stepsDone, setStepsDone] = useState(0)
  const [isDeveloped, setIsDeveloped] = useState(false)

  const isMade = stepsDone == STEPS_OF_THE_MAKER

  useEffect(
    function makeNextStep() {
      if (isMade) {
        return
      }

      const nextStep = setTimeout(function finishStep() {
        setStepsDone(stepsDone + 1)
      }, STEP_MILLISECONDS)

      return function stopMaking() {
        clearTimeout(nextStep)
      }
    },
    [stepsDone, isMade],
  )

  function rememberDeveloped() {
    setIsDeveloped(true)
  }

  function makeAgain() {
    setIsDeveloped(false)
    setStepsDone(0)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcase.title}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcase.prompt}</Text>
      </View>

      <DevelopingPhoto
        caption={copy.showcase.caption}
        label={copy.pictureLabel}
        onDeveloped={rememberDeveloped}
        progress={stepsDone / STEPS_OF_THE_MAKER}
        seconds={9}
        style={styles.print}
      >
        <LighthousePicture />
      </DevelopingPhoto>

      <View style={styles.footer}>
        <Text style={styles.line}>{pickStatus(stepsDone, isDeveloped)}</Text>
        <Button
          disabled={isDeveloped == false}
          entrance="none"
          label={copy.showcase.again}
          onPress={makeAgain}
          size="sm"
          variant="outline"
        />
      </View>
    </ShowcaseSheet>
  )
}

function pickStatus(stepsDone: number, isDeveloped: boolean) {
  if (isDeveloped) {
    return copy.showcase.ready
  }

  if (stepsDone == STEPS_OF_THE_MAKER) {
    return copy.showcase.shake
  }

  if (stepsDone == 0) {
    return copy.showcase.waiting
  }

  const percentMade = (stepsDone * 100) / STEPS_OF_THE_MAKER

  return `${copy.showcase.making}, ${percentMade}%`
}

const STEPS_OF_THE_MAKER = 5
const STEP_MILLISECONDS = 900

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  line: {
    flexShrink: 1,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  print: {
    alignSelf: 'center',
  },
  footer: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
})
