import { Button } from 'base-native/button'
import { SocialButton } from 'base-native/social-button'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/social-button.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function SocialButtonShowcase() {
  const [signedInWith, setSignedInWith] = useState('')

  function handleGoogle() {
    setSignedInWith(copy.google)
  }

  function handleApple() {
    setSignedInWith(copy.apple)
  }

  function handleGithub() {
    setSignedInWith(copy.github)
  }

  function handleSignOut() {
    setSignedInWith('')
  }

  if (signedInWith != '') {
    return (
      <ShowcaseSheet>
        <View style={looks.words}>
          <Text style={looks.title}>{copy.showcaseWelcome}</Text>
          <Text style={looks.line}>
            {`${copy.showcaseSignedIn} ${signedInWith}.`}
          </Text>
        </View>

        <Button
          entrance="none"
          label={copy.showcaseSignOut}
          size="lg"
          variant="outline"
          onPress={handleSignOut}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <View style={looks.choices}>
        <SocialButton
          entrance="none"
          label={copy.showcaseGoogle}
          platform="google"
          variant="color"
          onPress={handleGoogle}
        />
        <SocialButton
          entrance="none"
          label={copy.showcaseApple}
          platform="apple"
          variant="color"
          onPress={handleApple}
        />
        <SocialButton
          entrance="none"
          label={copy.showcaseGithub}
          platform="github"
          variant="color"
          onPress={handleGithub}
        />
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  words: {
    gap: 6,
  },
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  choices: {
    gap: 10,
  },
})
