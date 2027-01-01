import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { type Direction, DirectionProvider } from 'touchmade/direction'
import {
  isRightToLeftLanguage,
  LanguagePicker,
} from 'touchmade/language-picker'

import copy from '@/copy/language-picker.json'
import { ScreenPhone } from '@/docs/stages/screen-phone'

export function LanguagePickerShowcase() {
  const [code, setCode] = useState<string | null>(null)
  const [isWelcomed, setIsWelcomed] = useState(false)

  function welcome(chosenCode: string) {
    setCode(chosenCode)
    setIsWelcomed(true)
  }

  function chooseAgain() {
    setIsWelcomed(false)
  }

  let view = 'choosing'

  if (isWelcomed) {
    view = 'welcome'
  }

  return (
    <ScreenPhone hint={copy.hint}>
      <CrossFade name={view} style={styles.screen}>
        <View style={styles.room}>
          {isWelcomed && code != null && (
            <WelcomeScreen code={code} onBack={chooseAgain} />
          )}
          {isWelcomed == false && (
            <LanguagePicker
              defaultValue={code}
              languages={copy.languages}
              layout="screen"
              onContinue={welcome}
              phoneLanguage={copy.phoneLanguage}
            />
          )}
        </View>
      </CrossFade>
    </ScreenPhone>
  )
}

interface WelcomeScreenProps {
  code: string
  onBack: () => void
}

function WelcomeScreen({ code, onBack }: WelcomeScreenProps) {
  const welcome = copy.welcomes.find(function isInLanguage(candidate) {
    return candidate.code == code
  })
  let direction: Direction = 'ltr'

  if (isRightToLeftLanguage(code)) {
    direction = 'rtl'
  }

  if (welcome == null) {
    return null
  }

  return (
    <DirectionProvider direction={direction}>
      <View style={styles.welcome}>
        <Text style={styles.title}>{welcome.title}</Text>
        <Button
          entrance="none"
          label={welcome.back}
          onPress={onBack}
          size="lg"
          variant="outline"
        />
      </View>
    </DirectionProvider>
  )
}

const SCREEN_HEIGHT = 760

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  room: {
    height: SCREEN_HEIGHT,
  },
  welcome: {
    height: SCREEN_HEIGHT,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 20,
    paddingHorizontal: 24,
  },
  title: {
    color: design.foreground,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.8,
    lineHeight: 40,
  },
})
