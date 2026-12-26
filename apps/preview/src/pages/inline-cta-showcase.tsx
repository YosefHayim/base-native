import { Button } from 'base-native/button'
import { InlineCta } from 'base-native/inline-cta'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/inline-cta.json'

export function InlineCtaShowcase() {
  const [attempt, setAttempt] = useState(0)
  const [isSubscribed, setIsSubscribed] = useState(false)

  function rememberSubscription() {
    setIsSubscribed(true)
  }

  function startOver() {
    setAttempt(attempt + 1)
    setIsSubscribed(false)
  }

  return (
    <View style={looks.column}>
      <InlineCta
        confirmation={copy.showcaseConfirmation}
        entrance="none"
        fieldLabel={copy.showcaseField}
        key={attempt}
        layout="email"
        onSubmitAddress={rememberSubscription}
        placeholder={copy.showcasePlaceholder}
        submitLabel={copy.showcaseSubmit}
        supporting={copy.showcaseSupporting}
        title={copy.showcaseTitle}
      />

      <View style={looks.undoSlot}>
        {isSubscribed && (
          <Button
            label={copy.showcaseAgain}
            onPress={startOver}
            size="small"
            variant="ghost"
          />
        )}
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  column: {
    width: '100%',
    maxWidth: 460,
    alignItems: 'center',
  },
  // Out of flow below the box, so the box alone sits in the middle.
  undoSlot: {
    position: 'absolute',
    top: '100%',
    paddingTop: 4,
  },
})
