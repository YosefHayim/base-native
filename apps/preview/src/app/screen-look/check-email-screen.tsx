import { CheckEmailScreen } from 'base-native/check-email-screen'
import { useLocalSearchParams } from 'expo-router'

import copy from '@/copy/check-email-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

function leaveScreen() {}

export default function CheckEmailLookRoute() {
  const { state, phone } = useLocalSearchParams<{
    state?: string
    phone?: string
  }>()

  let words = {}

  if (state == 'german') {
    words = copy.german
  }

  async function sendAgain() {
    await new Promise(function wait(finish) {
      setTimeout(finish, 900)
    })

    if (state == 'wrong') {
      return { message: copy.tooOften }
    }

    return undefined
  }

  const screen = (
    <CheckEmailScreen
      email={copy.email}
      mail={copy.mail}
      resendSeconds={3}
      words={words}
      onBack={leaveScreen}
      onChangeEmail={leaveScreen}
      onOpenMail={leaveScreen}
      onResend={sendAgain}
    />
  )

  if (phone == '1') {
    return <PhoneStage device="iphone">{screen}</PhoneStage>
  }

  return screen
}
