import { DirectionProvider } from 'base-native/direction'
import { type UnlockKind, UnlockScreen } from 'base-native/unlock-screen'
import { useLocalSearchParams } from 'expo-router'

import copy from '@/copy/unlock-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

function leaveScreen() {}

export default function UnlockLookRoute() {
  const { state, phone, kind } = useLocalSearchParams<{
    state?: string
    phone?: string
    kind?: UnlockKind
  }>()

  const shownKind = kind ?? 'pin'

  async function unlock(pin: string) {
    await new Promise(function wait(finish) {
      if (state != 'waiting') {
        setTimeout(finish, 900)
      }
    })

    if (shownKind != 'pin' && state == 'wrong') {
      return { message: copy.wrongFace }
    }

    if (shownKind == 'pin' && pin != copy.rightPin) {
      return { message: copy.wrongPin }
    }

    return undefined
  }

  const screen = (
    <UnlockScreen
      kind={shownKind}
      person={{ name: copy.person }}
      onNotMe={leaveScreen}
      onUnlock={unlock}
      onUsePassword={leaveScreen}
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
