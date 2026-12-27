import { DirectionProvider } from 'base-native/direction'
import { InviteScreen } from 'base-native/invite-screen'
import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'

import copy from '@/copy/invite-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

function leaveScreen() {}

export default function InviteLookRoute() {
  const { state, phone } = useLocalSearchParams<{
    state?: string
    phone?: string
  }>()
  const [hasJuneJoined, setHasJuneJoined] = useState(false)

  let friends = copy.friends

  if (state == 'nobody') {
    friends = []
  }

  if (hasJuneJoined) {
    friends = copy.friends.map(function join(friend) {
      return { ...friend, hasJoined: true }
    })
  }

  // The last friend comes in after the link was shared.
  async function share() {
    await new Promise(function wait(finish) {
      setTimeout(finish, 900)
    })

    if (state == 'failed') {
      throw new Error('Nothing to share with')
    }

    setHasJuneJoined(true)
  }

  const screen = (
    <InviteScreen
      code={copy.code}
      friends={friends}
      link={copy.link}
      person={{ name: copy.person }}
      onBack={leaveScreen}
      onShare={share}
    />
  )

  if (phone == '1') {
    return <PhoneStage device="iphone">{screen}</PhoneStage>
  }

  if (state == 'rtl') {
    return <DirectionProvider direction="rtl">{screen}</DirectionProvider>
  }

  return screen
}
