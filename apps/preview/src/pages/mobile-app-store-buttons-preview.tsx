import { design } from 'base-native/design'
import { DirectionProvider } from 'base-native/direction'
import {
  type MobileAppStore,
  MobileAppStoreButton,
  type MobileAppStoreVariant,
} from 'base-native/mobile-app-store-buttons'
import { Linking, StyleSheet, View } from 'react-native'

import copy from '@/copy/mobile-app-store-buttons.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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
    <SampleCase
      api={`store="${storeCase.store}"`}
      key={storeCase.store}
      name={storeCase.name}
      span="half"
    >
      <StorePair storeCase={storeCase} variant="default" />
    </SampleCase>
  )
}

function showOutlinedStore(storeCase: StoreCase) {
  return (
    <SampleCase
      api={`store="${storeCase.store}"\nvariant="outline"`}
      key={storeCase.store}
      name={storeCase.name}
      span="half"
    >
      <StorePair storeCase={storeCase} variant="outline" />
    </SampleCase>
  )
}

export function MobileAppStoreButtonsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.filledNote} title={copy.filledTitle}>
        {STORES.map(showFilledStore)}
      </SampleGroup>

      <SampleGroup note={copy.outlinedNote} title={copy.outlinedTitle}>
        {STORES.map(showOutlinedStore)}
      </SampleGroup>

      <SampleGroup note={copy.languagesNote} title={copy.languagesTitle}>
        <SampleCase api={copy.germanApi} name={copy.germanCaseName} span="half">
          <StorePair storeCase={GERMAN_CASE} variant="default" />
        </SampleCase>

        <SampleCase api={copy.hebrewApi} name={copy.hebrewCaseName} span="half">
          <DirectionProvider direction="rtl" entrance="none">
            <StorePair storeCase={HEBREW_CASE} variant="default" />
          </DirectionProvider>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
