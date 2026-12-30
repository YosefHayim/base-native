import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { MobileAppStoreButton } from 'touchmade/mobile-app-store-buttons'

import copy from '@/copy/mobile-app-store-buttons.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
    const openingTitle = `${copy.showcaseOpening} ${chosenStore}`

    return (
      <ShowcaseSheet>
        <ShowcaseTitle>{openingTitle}</ShowcaseTitle>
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
      <View style={styles.words}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <View style={styles.badges}>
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

const styles = StyleSheet.create({
  words: {
    gap: 6,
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
