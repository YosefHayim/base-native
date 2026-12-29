import { DeleteAccountScreen } from 'touchmade/delete-account-screen'

import { deleteAccount, loadLeaving } from '../data/delete-account-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function DeleteAccountPage({ insets, goBack, goHome }: KitScreenProps) {
  const { loaded: leaving, hasFailed, tryAgain } = useLoaded(loadLeaving)

  if (leaving == null) {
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
    <DeleteAccountScreen
      insets={insets}
      losses={leaving.losses}
      reasons={leaving.reasons}
      onBack={goBack}
      onDelete={deleteAccount}
      onDone={goHome}
    />
  )
}
