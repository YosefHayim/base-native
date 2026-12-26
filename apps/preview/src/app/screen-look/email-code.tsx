import { EmailCodeScreen } from 'base-native/email-code-screen'
import { ThemeProvider } from 'base-native/theme-provider'
import { useLocalSearchParams } from 'expo-router'

import copy from '@/copy/email-code-screen.json'

export default function EmailCodeLook() {
  const { state } = useLocalSearchParams<{ state?: string }>()

  function leave() {}

  async function checkCode(code: string) {
    await wait(CHECK_TIME)

    if (state == 'waiting') {
      await new Promise(function neverAnswer() {})
    }

    if (code == copy.rightCode) {
      return undefined
    }

    return { message: copy.wrongCode }
  }

  async function sendNewCode() {
    await wait(CHECK_TIME)
  }

  return (
    <ThemeProvider>
      <EmailCodeScreen
        email={copy.email}
        onBack={leave}
        onChangeEmail={leave}
        onCheck={checkCode}
        onResend={sendNewCode}
      />
    </ThemeProvider>
  )
}

const CHECK_TIME = 900

function wait(milliseconds: number) {
  return new Promise(function startWaiting(finishWaiting) {
    setTimeout(finishWaiting, milliseconds)
  })
}
