import {
  type EditedProfile,
  EditProfileScreen,
} from 'touchmade/edit-profile-screen'

import { loadEditedProfile, saveProfile } from '../data/edit-profile-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function EditProfilePage({ insets, goBack }: KitScreenProps) {
  const { loaded: profile, hasFailed, tryAgain } = useLoaded(loadEditedProfile)

  async function handleSave(editedProfile: EditedProfile) {
    await saveProfile(editedProfile)
    goBack()
  }

  if (profile == null) {
    return (
      <WaitingScreen
        hasFailed={hasFailed}
        insets={insets}
        onBack={goBack}
        onRetry={tryAgain}
      />
    )
  }

  return (
    <EditProfileScreen
      defaultProfile={profile}
      insets={insets}
      onBack={goBack}
      onSave={handleSave}
    />
  )
}
