import { NewPasswordScreen } from 'base-native/new-password-screen'
import { ThemeProvider } from 'base-native/theme-provider'
import { useLocalSearchParams } from 'expo-router'

import copy from '@/copy/new-password-screen.json'

async function waitForever() {
  await new Promise(function neverFinish() {})
}

async function sayUsedBefore() {
  return { field: 'password', message: copy.usedBefore }
}

async function loseConnection() {
  throw new Error('No connection')
}

async function save() {}

const answers = {
  saved: save,
  waiting: waitForever,
  wrong: sayUsedBefore,
  failed: loseConnection,
}

function ignorePress() {}

export default function NewPasswordScreenRoute() {
  const { state = 'saved' } = useLocalSearchParams<{
    state?: keyof typeof answers
  }>()

  return (
    <ThemeProvider>
      <NewPasswordScreen
        insets={{ top: 47, bottom: 18 }}
        onBack={ignorePress}
        onDone={ignorePress}
        onSave={answers[state]}
      />
    </ThemeProvider>
  )
}
