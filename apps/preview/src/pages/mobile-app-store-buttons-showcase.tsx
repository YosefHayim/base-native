import { Button } from 'base-native/button'
import { MobileAppStoreButton } from 'base-native/mobile-app-store-buttons'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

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
        <Pressable accessibilityRole="button" onPress={handleApple}>
          <MobileAppStoreButton
            entrance="none"
            eyebrow={copy.appleStoreEyebrow}
            size="lg"
            store="apple-app-store"
            storeName={copy.appleStoreName}
          />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={handleGoogle}>
          <MobileAppStoreButton
            entrance="none"
            eyebrow={copy.googlePlayEyebrow}
            size="lg"
            store="google-play"
            storeName={copy.googlePlayName}
          />
        </Pressable>
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  words: {
    gap: 6,
  },
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  badges: {
    gap: 10,
  },
})
