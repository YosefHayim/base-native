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

export interface SignInTryProps {
  movement: PressMovement
}

export function SignInTry({ movement }: SignInTryProps) {
  const [email, setEmail] = useState('')

  return (
    <View id="front-sign-in" style={styles.screen}>
      <View style={styles.heading}>
        <View style={styles.mark}>
          <Text style={styles.markLetter}>{signInScreen.mark}</Text>
        </View>
        <Text style={styles.title}>{signInScreen.title}</Text>
        <Text style={styles.line}>{signInScreen.line}</Text>
      </View>

      <View style={styles.ways}>
        {loginWays.map(function showWay(way) {
          return <LoginButton key={way.platform} {...way} />
        })}
      </View>

      <View style={styles.ways}>
        <TextField
          kind="email"
          label={signInScreen.email}
          onChangeText={setEmail}
          placeholder={signInScreen.placeholder}
          value={email}
        />
        <Button label={signInScreen.button} movement={movement} size="lg" />
      </View>
    </View>
  )
}

// Drawn a little larger than on a real phone, so it can be read and pressed on
// the small phone of a page.
const LARGER = 1.14

const styles = StyleSheet.create({
  screen: {
    width: `${100 / LARGER}%`,
    height: `${100 / LARGER}%`,
    transform: [{ scale: LARGER }],
    // Grown from the middle, so it is the same in right to left.
    alignSelf: 'center',
    transformOrigin: 'top center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: design.background,
  },
  heading: {
    gap: 6,
  },
  mark: {
    width: 58,
    height: 58,
    marginBottom: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: design.radiusLarge,
    backgroundColor: design.primary,
  },
  markLetter: {
    color: design.primaryForeground,
    fontSize: 30,
    fontWeight: '700',
  },
  ways: {
    gap: 10,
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
