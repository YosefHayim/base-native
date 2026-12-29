import { Linking, StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import {
  type MobileAppStore,
  MobileAppStoreButton,
  type MobileAppStoreVariant,
} from 'touchmade/mobile-app-store-buttons'

import copy from '@/copy/mobile-app-store-buttons.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface StoreCase {
  eyebrow: string
  name: string
  store: MobileAppStore
  storePage: string
}

interface StorePairProps {
  storeCase: StoreCase
  variant: MobileAppStoreVariant
}

function StorePair({ storeCase, variant }: StorePairProps) {
  function openStorePage() {
    Linking.openURL(storeCase.storePage)
  }

  return (
    <View style={looks.pair}>
      <MobileAppStoreButton
        entrance="none"
        eyebrow={storeCase.eyebrow}
        size="md"
        store={storeCase.store}
        storeName={storeCase.name}
        variant={variant}
        onPress={openStorePage}
      />

      <MobileAppStoreButton
        entrance="none"
        eyebrow={storeCase.eyebrow}
        size="lg"
        store={storeCase.store}
        storeName={storeCase.name}
        variant={variant}
        onPress={openStorePage}
      />
    </View>
  )
}

function showFilledStore(storeCase: StoreCase) {
  return (
    <ExampleCase
      api={`store="${storeCase.store}"`}
      key={storeCase.store}
      name={storeCase.name}
      span="half"
    >
      <StorePair storeCase={storeCase} variant="default" />
    </ExampleCase>
  )
}

function showOutlinedStore(storeCase: StoreCase) {
  return (
    <ExampleCase
      api={`store="${storeCase.store}"\nvariant="outline"`}
      key={storeCase.store}
      name={storeCase.name}
      span="half"
    >
      <StorePair storeCase={storeCase} variant="outline" />
    </ExampleCase>
  )
}

export function MobileAppStoreButtonsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.filledNote} title={copy.filledTitle}>
        {STORES.map(showFilledStore)}
      </ExampleGroup>

      <ExampleGroup note={copy.outlinedNote} title={copy.outlinedTitle}>
        {STORES.map(showOutlinedStore)}
      </ExampleGroup>

      <ExampleGroup note={copy.languagesNote} title={copy.languagesTitle}>
        <ExampleCase
          api={copy.germanApi}
          name={copy.germanCaseName}
          span="half"
        >
          <StorePair storeCase={GERMAN_CASE} variant="default" />
        </ExampleCase>

        <ExampleCase
          api={copy.hebrewApi}
          name={copy.hebrewCaseName}
          span="half"
        >
          <DirectionProvider direction="rtl" entrance="none">
            <StorePair storeCase={HEBREW_CASE} variant="default" />
          </DirectionProvider>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  pair: {
    alignItems: 'center',
    maxWidth: '100%',
    gap: design.actionGap * 2,
  },
})

const STORES: readonly StoreCase[] = [
  {
    eyebrow: copy.appleStoreEyebrow,
    name: copy.appleStoreName,
    store: 'apple-app-store',
    storePage: 'https://www.apple.com/app-store/',
  },
  {
    eyebrow: copy.googlePlayEyebrow,
    name: copy.googlePlayName,
    store: 'google-play',
    storePage: 'https://play.google.com/store/apps',
  },
  {
    eyebrow: copy.galaxyStoreEyebrow,
    name: copy.galaxyStoreName,
    store: 'samsung-galaxy-store',
    storePage: 'https://galaxystore.samsung.com/',
  },
  {
    eyebrow: copy.appGalleryEyebrow,
    name: copy.appGalleryName,
    store: 'huawei-appgallery',
    storePage: 'https://appgallery.huawei.com/',
  },
]

const GERMAN_CASE: StoreCase = {
  eyebrow: copy.germanEyebrow,
  name: copy.germanName,
  store: 'samsung-galaxy-store',
  storePage: 'https://galaxystore.samsung.com/',
}

const HEBREW_CASE: StoreCase = {
  eyebrow: copy.hebrewEyebrow,
  name: copy.googlePlayName,
  store: 'google-play',
  storePage: 'https://play.google.com/store/apps',
}
