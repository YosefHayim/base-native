import { MobileAppStoreButton } from 'base-native/mobile-app-store-buttons'

import copy from '@/copy/mobile-app-store-buttons.json'

import { createPlayground } from '../playground-section/playground'

export const mobileAppStoreButtonsPlayground = createPlayground({
  control: MobileAppStoreButton,
  apiRows: copy.api,
  importsByPath: {
    'base-native/mobile-app-store-buttons': { MobileAppStoreButton },
  },
  start: (
    <MobileAppStoreButton
      eyebrow={copy.appleStoreEyebrow}
      store="apple-app-store"
      storeName={copy.appleStoreName}
    />
  ),
})
