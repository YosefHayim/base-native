import { useState } from 'react'
import { SignedInDevices } from 'touchmade/signed-in-devices'

import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { exampleApp, waitLikeANetwork } from '@/docs/example-apps/example-app'

import {
  devicesNow,
  laptop,
  phone,
  tablet,
  windowsComputer,
} from './signed-in-devices-list'

export function SignedInDevicesShowcase() {
  const [devices, setDevices] = useState([
    phone,
    laptop,
    tablet,
    windowsComputer,
  ])

  async function signOut(deviceId: string) {
    await waitLikeANetwork()

    setDevices(function dropDevice(devicesBefore) {
      return devicesBefore.filter(function staysSignedIn(device) {
        return device.id != deviceId
      })
    })
  }

  return (
    <ShowcaseSheet>
      <SignedInDevices
        devices={devices}
        entrance="none"
        now={devicesNow}
        thisDeviceId={phone.id}
        onSignOut={signOut}
        onSignOutOthers={exampleApp.saysYes}
      />
    </ShowcaseSheet>
  )
}
