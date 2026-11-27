import {
  MobileAppStoreButton,
  type MobileAppStore,
  type MobileAppStoreVariant,
} from 'base-native/mobile-app-store-buttons'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/mobile-app-store-buttons.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface StoreCase {
  api: string
  eyebrow: string
  name: string
  store: MobileAppStore
}

interface VariantBoard {
  cases: readonly StoreCase[]
  note: string
  title: string
  variant: MobileAppStoreVariant
}

function showStoreCase(
  storeCase: StoreCase,
  variant: MobileAppStoreVariant,
) {
  return (
    <SampleCase
      api={storeCase.api}
      key={`${variant}-${storeCase.store}`}
      name={storeCase.name}
      span="half"
    >
      <View style={looks.stack}>
        <MobileAppStoreButton
          entrance="none"
          eyebrow={storeCase.eyebrow}
          size="m"
          store={storeCase.store}
          storeName={storeCase.name}
          variant={variant}
        />

        <MobileAppStoreButton
          entrance="none"
          eyebrow={storeCase.eyebrow}
          size="l"
          store={storeCase.store}
          storeName={storeCase.name}
          variant={variant}
        />
      </View>
    </SampleCase>
  )
}

function showVariantBoard(board: VariantBoard) {
  function showCase(storeCase: StoreCase) {
    return showStoreCase(storeCase, board.variant)
  }

  return (
    <SampleGroup key={board.variant} note={board.note} title={board.title}>
      {board.cases.map(showCase)}
    </SampleGroup>
  )
}

export function MobileAppStoreButtonsPreview() {
  return <SampleBoard>{VARIANT_BOARDS.map(showVariantBoard)}</SampleBoard>
}

const looks = StyleSheet.create({
  stack: {
    width: '100%',
    gap: theme.actionGap,
  },
})

const FILLED_CASES: readonly StoreCase[] = [
  {
    api: copy.googlePlayFilledApi,
    eyebrow: copy.googlePlayEyebrow,
    name: copy.googlePlayName,
    store: 'google-play',
  },
  {
    api: copy.appleStoreFilledApi,
    eyebrow: copy.appleStoreEyebrow,
    name: copy.appleStoreName,
    store: 'apple-app-store',
  },
  {
    api: copy.galaxyStoreFilledApi,
    eyebrow: copy.galaxyStoreEyebrow,
    name: copy.galaxyStoreName,
    store: 'samsung-galaxy-store',
  },
  {
    api: copy.appGalleryFilledApi,
    eyebrow: copy.appGalleryEyebrow,
    name: copy.appGalleryName,
    store: 'huawei-appgallery',
  },
]

const OUTLINED_CASES: readonly StoreCase[] = [
  {
    api: copy.googlePlayOutlinedApi,
    eyebrow: copy.googlePlayEyebrow,
    name: copy.googlePlayName,
    store: 'google-play',
  },
  {
    api: copy.appleStoreOutlinedApi,
    eyebrow: copy.appleStoreEyebrow,
    name: copy.appleStoreName,
    store: 'apple-app-store',
  },
  {
    api: copy.galaxyStoreOutlinedApi,
    eyebrow: copy.galaxyStoreEyebrow,
    name: copy.galaxyStoreName,
    store: 'samsung-galaxy-store',
  },
  {
    api: copy.appGalleryOutlinedApi,
    eyebrow: copy.appGalleryEyebrow,
    name: copy.appGalleryName,
    store: 'huawei-appgallery',
  },
]

const VARIANT_BOARDS: readonly VariantBoard[] = [
  {
    cases: FILLED_CASES,
    note: copy.filledNote,
    title: copy.filledTitle,
    variant: 'filled',
  },
  {
    cases: OUTLINED_CASES,
    note: copy.outlinedNote,
    title: copy.outlinedTitle,
    variant: 'outlined',
  },
]
