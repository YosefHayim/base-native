import { Share } from 'react-native'
import { InviteScreen } from 'touchmade/invite-screen'

import { loadInvitation } from '../data/invite-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function InvitePage({ insets, goBack }: KitScreenProps) {
  const { loaded: invitation, hasFailed, tryAgain } = useLoaded(loadInvitation)

  if (invitation == null) {
    return (
      <WaitingScreen
        hasFailed={hasFailed}
        insets={insets}
        onBack={goBack}
        onRetry={tryAgain}
      />
    )
  }

  const { personName, link, code, friends } = invitation

  async function handleShare() {
    await Share.share({ message: link })
  }

  return (
    <InviteScreen
      code={code}
      friends={friends}
      insets={insets}
      link={link}
      person={{ name: personName }}
      onBack={goBack}
      onShare={handleShare}
    />
  )
}
