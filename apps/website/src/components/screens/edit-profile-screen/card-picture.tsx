import { EditProfileScreen } from 'touchmade/edit-profile-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'
import { noa } from '@/docs/example-apps/example-people'
import copy from './words.json'

export function EditProfileScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <EditProfileScreen
        defaultProfile={copy.profile}
        person={noa}
        onChoosePicture={exampleApp.opensAnotherScreen}
        onSave={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
