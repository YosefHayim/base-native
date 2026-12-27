import { EditProfileScreen } from 'base-native/edit-profile-screen'

import copy from '@/copy/edit-profile-screen.json'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function EditProfileScreenSample() {
  return (
    <ScreenSample>
      <EditProfileScreen
        defaultProfile={copy.profile}
        onChoosePicture={exampleApp.opensAnotherScreen}
        onSave={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
