import { SignUpScreen } from 'base-native/sign-up-screen'
import { ThemeProvider } from 'base-native/theme-provider'
import { useLocalSearchParams } from 'expo-router'

import copy from '@/copy/sign-up-screen.json'

async function waitForever() {
  await new Promise(function neverFinish() {})
}

async function sayTaken() {
  return { field: 'email', message: copy.taken }
}

async function loseConnection() {
  throw new Error('No connection')
}

const answers = {
  waiting: waitForever,
  wrong: sayTaken,
  failed: loseConnection,
}

function ignorePress() {}

interface LookParams extends Record<string, string> {
  state: keyof typeof answers
  language: 'english' | 'german'
}

export default function SignUpScreenRoute() {
  const { state = 'waiting', language } = useLocalSearchParams<LookParams>()
  let words = {}

  if (language == 'german') {
    words = copy.germanWords
  }

  return (
    <ThemeProvider>
      <SignUpScreen
        insets={{ top: 47, bottom: 18 }}
        words={words}
        onApple={ignorePress}
        onBack={ignorePress}
        onGoogle={ignorePress}
        onPrivacy={ignorePress}
        onSignIn={ignorePress}
        onSignUp={answers[state]}
        onTerms={ignorePress}
      />
    </ThemeProvider>
  )
}
