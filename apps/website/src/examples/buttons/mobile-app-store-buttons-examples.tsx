import { Linking, StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import {
  type MobileAppStore,
  MobileAppStoreButton,
  type MobileAppStoreVariant,
} from 'touchmade/mobile-app-store-buttons'
import { Text } from 'touchmade/text'
import { TextLink } from 'touchmade/text-link'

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
    <View style={styles.pair}>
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

// A drawn button is fine inside an app. Elsewhere the stores want their own picture.
function OfficialBadges() {
  return (
    <Text style={styles.official}>
      {`${copy.officialBefore} `}
      {OFFICIAL_BADGES.map(function showLink({ name, address }, position) {
        return (
          <Text key={name}>
            {position > 0 && ', '}
            <TextLink href={address}>{name}</TextLink>
          </Text>
        )
      })}
    </Text>
  )
}

export function MobileAppStoreButtonsExamples() {
  return (
    <ExampleBoard>
      <OfficialBadges />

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

const styles = StyleSheet.create({
  pair: {
    alignItems: 'center',
    maxWidth: '100%',
    gap: design.actionGap * 2,
  },
  official: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 22,
  },
})

const OFFICIAL_BADGES = [
  {
    name: copy.officialApple,
    address: 'https://developer.apple.com/app-store/marketing/guidelines/',
  },
  {
    name: copy.officialGoogle,
    address:
      'https://partnermarketinghub.withgoogle.com/brands/google-play/google-play/lockups-icons-badges/',
  },
  {
    name: copy.officialSamsung,
    address: 'https://developer.samsung.com/galaxy-store/gsb-promotion.html',
  },
  {
    name: copy.officialHuawei,
    address:
      'https://developer.huawei.com.cn/consumer/en/doc/development/AppGallery-connect-Guides/appgallery-agd-create-stamped',
  },
]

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
