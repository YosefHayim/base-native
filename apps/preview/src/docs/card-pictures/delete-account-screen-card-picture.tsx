import { DeleteAccountScreen } from 'touchmade/delete-account-screen'

import copy from '@/copy/delete-account-screen.json'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

export function DeleteAccountScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <DeleteAccountScreen
        locale="en-GB"
        losses={copy.losses}
        onBack={exampleApp.opensAnotherScreen}
        onDelete={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
