import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { SocialButton, type SocialButtonStatus } from 'touchmade/social-button'

import copy from '@/copy/social-button.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

type ChoirPlatform = 'google' | 'apple' | 'github'

interface SignInChoice {
  platform: ChoirPlatform
  label: string
  loadingLabel: string
}

export function SocialButtonShowcase() {
  const [chosen, setChosen] = useState<ChoirPlatform | null>(null)
  const [status, setStatus] = useState<SocialButtonStatus>('idle')
  const [isSignedIn, setIsSignedIn] = useState(false)

  useEffect(
    function pretendToSignIn() {
      if (status == 'loading') {
        return startStep(OPENING_MILLISECONDS, function answer() {
          setStatus('done')
        })
      }

      if (status == 'done') {
        return startStep(CHECK_MILLISECONDS, function welcome() {
          setIsSignedIn(true)
        })
      }

      return undefined
    },
    [status],
  )

  function signOut() {
    setChosen(null)
    setStatus('idle')
    setIsSignedIn(false)
  }

  function showChoice({ platform, label, loadingLabel }: SignInChoice) {
    const isChosen = platform == chosen

    function signIn() {
      setChosen(platform)
      setStatus('loading')
    }

    return (
      <SocialButton
        disabled={status != 'idle' && isChosen == false}
        words={{ finished: copy.showcaseWelcome, loading: loadingLabel }}
        entrance="none"
        key={platform}
        label={label}
        platform={platform}
        status={pickOwnStatus(isChosen, status)}
        variant="color"
        onPress={signIn}
      />
    )
  }

  if (isSignedIn && chosen != null) {
    return (
      <ShowcaseSheet view="welcome">
        <View style={styles.words}>
          <ShowcaseTitle>{copy.showcaseWelcome}</ShowcaseTitle>
          <Text style={styles.line}>
            {`${copy.showcaseSignedIn} ${copy[chosen]}.`}
          </Text>
        </View>

        <Button
          entrance="none"
          label={copy.showcaseSignOut}
          size="lg"
          variant="outline"
          onPress={signOut}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet view="sign-in">
      <View style={styles.words}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <View style={styles.choices}>{SIGN_IN_CHOICES.map(showChoice)}</View>
    </ShowcaseSheet>
  )
}

const OPENING_MILLISECONDS = 3600
const CHECK_MILLISECONDS = 1200

function startStep(milliseconds: number, takeStep: () => void) {
  const timer = setTimeout(takeStep, milliseconds)

  return function stopStep() {
    clearTimeout(timer)
  }
}

function pickOwnStatus(
  isChosen: boolean,
  status: SocialButtonStatus,
): SocialButtonStatus {
  if (isChosen) {
    return status
  }

  return 'idle'
}

const SIGN_IN_CHOICES: readonly SignInChoice[] = [
  {
    platform: 'google',
    label: copy.showcaseGoogle,
    loadingLabel: copy.showcaseOpeningGoogle,
  },
  {
    platform: 'apple',
    label: copy.showcaseApple,
    loadingLabel: copy.showcaseOpeningApple,
  },
  {
    platform: 'github',
    label: copy.showcaseGithub,
    loadingLabel: copy.showcaseOpeningGithub,
  },
]

const styles = StyleSheet.create({
  words: {
    gap: 6,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  choices: {
    gap: 10,
  },
})
