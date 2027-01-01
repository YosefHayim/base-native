import { Button } from 'touchmade/button'
import { RateApp } from 'touchmade/rate-app'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

const settingWidth = { width: 340, maxWidth: '100%' } as const

export const rateAppPlayground = createPlayground({
  control: RateApp,
  apiRows: copy.api,
  otherKitParts: [Button],
  importsByPath: { 'touchmade/rate-app': { RateApp } },
  start: (
    <RateApp
      appName="Parcels"
      store="apple-app-store"
      style={settingWidth}
      onOpenStore={function openStore() {}}
      onWriteToUs={function writeToUs() {}}
    />
  ),
})
