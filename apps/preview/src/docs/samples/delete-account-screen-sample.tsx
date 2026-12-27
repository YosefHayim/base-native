import { DeleteAccountScreen } from 'base-native/delete-account-screen'

import copy from '@/copy/delete-account-screen.json'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function DeleteAccountScreenSample() {
  return (
    <ScreenSample>
      <DeleteAccountScreen
        locale="en-GB"
        losses={copy.losses}
        onBack={exampleApp.opensAnotherScreen}
        onDelete={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
