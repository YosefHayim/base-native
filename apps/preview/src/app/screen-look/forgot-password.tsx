import { ForgotPasswordScreen } from 'base-native/forgot-password-screen'
import { ThemeProvider } from 'base-native/theme-provider'
import { useLocalSearchParams } from 'expo-router'

import copy from '@/copy/forgot-password-screen.json'

export default function ForgotPasswordLook() {
  const { state } = useLocalSearchParams<{ state?: string }>()

  function leave() {}

  async function sendLink() {
    if (state == 'waiting') {
      await new Promise(function neverAnswer() {})
    }

    await wait(SEND_TIME)

    if (state == 'wrong') {
      return { message: copy.tooManyTries }
    }

    return undefined
  }

  return (
    <ThemeProvider>
      <ForgotPasswordScreen onBack={leave} onSend={sendLink} />
    </ThemeProvider>
  )
}

const SEND_TIME = 900

function wait(milliseconds: number) {
  return new Promise(function startWaiting(finishWaiting) {
    setTimeout(finishWaiting, milliseconds)
  })
}
