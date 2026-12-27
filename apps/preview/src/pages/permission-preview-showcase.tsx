import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import {
  type LocationPrecision,
  PermissionPreview,
} from 'base-native/permission-preview'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/permission-preview.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function PermissionPreviewShowcase() {
  const [precision, setPrecision] = useState<LocationPrecision>('approximate')
  const [answer, setAnswer] = useState<string>()

  function continueToTheSystem() {
    setAnswer(copy.showcaseContinued)
  }

  function decline() {
    setAnswer(copy.showcaseDeclined)
  }

  function showAgain() {
    setAnswer(undefined)
    setPrecision('approximate')
  }

  if (answer != null) {
    return (
      <ShowcaseSheet view="answer">
        <Text accessibilityLiveRegion="polite" style={looks.answer}>
          {answer}
        </Text>
        <Button
          entrance="none"
          label={copy.showcaseAgain}
          onPress={showAgain}
          variant="outline"
        />
      </ShowcaseSheet>
    )
  }

  let sees = copy.showcaseApproximateSees
  let neverSees = copy.showcaseApproximateNever

  if (precision == 'exact') {
    sees = copy.showcaseExactSees
    neverSees = copy.showcaseExactNever
  }

  return (
    <ShowcaseSheet view="question">
      <PermissionPreview
        approximateCaption={copy.showcaseApproximateCaption}
        description={copy.showcaseDescription}
        exactCaption={copy.showcaseExactCaption}
        kind="location"
        neverSees={neverSees}
        onContinue={continueToTheSystem}
        onDecline={decline}
        onPrecisionChange={setPrecision}
        precision={precision}
        sees={sees}
        title={copy.showcaseTitle}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  answer: {
    color: design.foreground,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    paddingVertical: 40,
  },
})
