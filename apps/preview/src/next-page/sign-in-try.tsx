import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import type { PressMovement } from 'touchmade/parts/press-movement'
import { SocialButton, type SocialButtonStatus } from 'touchmade/social-button'
import { TextField } from 'touchmade/text-field'

import words from './words.json'

const { signInScreen } = words

const LOADING_MILLISECONDS = 2600
const DONE_MILLISECONDS = 1500

const loginWays = [
  { platform: 'apple', label: signInScreen.apple },
  { platform: 'google', label: signInScreen.google },
  { platform: 'github', label: signInScreen.github },
  { platform: 'microsoft', label: signInScreen.microsoft },
  { platform: 'discord', label: signInScreen.discord },
] as const

type LoginWay = (typeof loginWays)[number]

// Pretends to sign in, so each company's own waiting can be watched.
function LoginButton({ platform, label }: LoginWay) {
  const [status, setStatus] = useState<SocialButtonStatus>('idle')

  function handlePress() {
    setStatus('loading')
  }

  useEffect(
    function moveToNextStatus() {
      if (status == 'idle') {
        return
      }

      let wait = DONE_MILLISECONDS
      let nextStatus: SocialButtonStatus = 'idle'

      if (status == 'loading') {
        wait = LOADING_MILLISECONDS
        nextStatus = 'done'
      }

      const timer = setTimeout(function showNextStatus() {
        setStatus(nextStatus)
      }, wait)

      return function stopTimer() {
        clearTimeout(timer)
      }
    },
    [status],
  )

  return (
    <SocialButton
      label={label}
      onPress={handlePress}
      platform={platform}
      status={status}
    />
  )
}

interface SignInTryProps {
  movement: PressMovement
}

export function SignInTry({ movement }: SignInTryProps) {
  const [email, setEmail] = useState('')

  return (
    <View style={styles.screen}>
      <View style={styles.heading}>
        <Text style={styles.title}>{signInScreen.title}</Text>
        <Text style={styles.line}>{signInScreen.line}</Text>
      </View>

      {loginWays.map(function showWay(way) {
        return <LoginButton key={way.platform} {...way} />
      })}

      <TextField
        kind="email"
        label={signInScreen.email}
        onChangeText={setEmail}
        placeholder={signInScreen.placeholder}
        value={email}
      />
      <Button label={signInScreen.button} movement={movement} size="lg" />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 24,
    backgroundColor: design.background,
  },
  heading: {
    gap: 4,
    paddingBottom: 14,
  },
  title: {
    color: design.foreground,
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: -0.8,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 16,
  },
})
