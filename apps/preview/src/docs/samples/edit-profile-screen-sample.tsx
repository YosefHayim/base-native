import { EditProfileScreen } from 'touchmade/edit-profile-screen'

import copy from '@/copy/edit-profile-screen.json'

import { exampleApp } from '../example-app'
import { noa } from '../example-people'
import { ScreenSample } from './screen-sample'

export function EditProfileScreenSample() {
  return (
    <ScreenSample>
      <EditProfileScreen
        defaultProfile={copy.profile}
        person={noa}
        onChoosePicture={exampleApp.opensAnotherScreen}
        onSave={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
