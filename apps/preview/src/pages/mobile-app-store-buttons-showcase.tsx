import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { MobileAppStoreButton } from 'base-native/mobile-app-store-buttons'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/mobile-app-store-buttons.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function MobileAppStoreButtonsShowcase() {
  const [chosenStore, setChosenStore] = useState('')

  function handleApple() {
    setChosenStore(copy.appleStoreName)
  }

  function handleGoogle() {
    setChosenStore(copy.googlePlayName)
  }

  function handleBack() {
    setChosenStore('')
  }

  if (chosenStore != '') {
    return (
      <ShowcaseSheet>
        <Text
          style={looks.title}
        >{`${copy.showcaseOpening} ${chosenStore}`}</Text>
        <Button
          entrance="none"
          label={copy.showcaseBack}
          variant="outline"
          onPress={handleBack}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <View style={looks.badges}>
        <MobileAppStoreButton
          entrance="none"
          eyebrow={copy.appleStoreEyebrow}
          store="apple-app-store"
          storeName={copy.appleStoreName}
          onPress={handleApple}
        />
        <MobileAppStoreButton
          entrance="none"
          eyebrow={copy.googlePlayEyebrow}
          store="google-play"
          storeName={copy.googlePlayName}
          onPress={handleGoogle}
        />
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  words: {
    gap: 6,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
})
