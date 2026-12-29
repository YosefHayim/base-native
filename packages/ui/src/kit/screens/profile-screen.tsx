import { ProfileScreen } from 'touchmade/profile-screen'

import { loadProfile } from '../data/profile-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function ProfilePage({ insets, openScreen, goBack }: KitScreenProps) {
  const { loaded: profile, hasFailed, tryAgain } = useLoaded(loadProfile)

  function handleEdit() {
    openScreen('edit-profile-screen')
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
    <ProfileScreen
      insets={insets}
      numbers={profile.numbers}
      person={profile.person}
      onBack={goBack}
      onEdit={handleEdit}
    />
  )
}
