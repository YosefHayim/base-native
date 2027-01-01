import { SignedInDevices } from 'touchmade/signed-in-devices'
import { exampleApp } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import { devicesNow, laptop, phone, tablet } from './list'
import copy from './words.json'

const stageWidth = { width: 340 }

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const signedInDevicesPlayground = createPlayground({
  control: SignedInDevices,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/signed-in-devices': { SignedInDevices },
  },
  start: (
    <SignedInDevices
      devices={[phone, laptop, tablet]}
      now={devicesNow}
      status="ready"
      style={stageWidth}
      thisDeviceId="phone"
      onRetry={exampleApp.opensAnotherScreen}
      onSignOut={exampleApp.opensAnotherScreen}
      onSignOutOthers={exampleApp.opensAnotherScreen}
    />
  ),
  leavesOut: ['now'],
  kinds: {
    thisDeviceId: { type: 'choice', choices: ['phone', 'laptop', 'tablet'] },
    onRetry: opensScreen,
    onSignOut: opensScreen,
    onSignOutOthers: opensScreen,
  },
  dataTypes: {
    devices: 'SignedInDevice[]',
  },
})
