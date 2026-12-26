import { SignInScreen } from 'base-native/sign-in-screen'
import { useLocalSearchParams } from 'expo-router'

import copy from '@/copy/sign-in-screen.json'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

function leaveScreen() {}

export default function SignInLookRoute() {
  const { state } = useLocalSearchParams<{ state?: string }>()

  let words = {}

  if (state == 'german') {
    words = copy.german
  }

  if (state == 'hebrew') {
    words = copy.hebrew
  }

  async function answer() {
    if (state == 'waiting') {
      await new Promise(function wait() {})
    }

    if (state == 'failed') {
      throw new Error('Network request failed')
    }

    return { field: 'password', message: copy.problem }
  }

  return (
    <SignInScreen
      insets={{ top: 47, bottom: 20 }}
      words={words}
      onApple={leaveScreen}
      onForgotPassword={leaveScreen}
      onGoogle={leaveScreen}
      onPasskey={leaveScreen}
      onSignIn={answer}
      onSignUp={leaveScreen}
    />
  )
}
