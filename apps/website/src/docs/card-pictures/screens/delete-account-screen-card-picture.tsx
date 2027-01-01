import { DeleteAccountScreen } from 'touchmade/delete-account-screen'

import copy from '@/copy/delete-account-screen.json'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'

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
