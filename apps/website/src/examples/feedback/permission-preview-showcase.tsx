import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  type LocationPrecision,
  PermissionPreview,
} from 'touchmade/permission-preview'

import copy from '@/copy/permission-preview.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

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
        <Text accessibilityLiveRegion="polite" style={styles.answer}>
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
        words={{
          approximateCaption: copy.showcaseApproximateCaption,
          exactCaption: copy.showcaseExactCaption,
        }}
        description={copy.showcaseDescription}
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

const styles = StyleSheet.create({
  answer: {
    color: design.foreground,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    paddingVertical: 40,
  },
})
