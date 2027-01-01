import { DeleteAccountScreen } from 'touchmade/delete-account-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'
import copy from './words.json'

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
