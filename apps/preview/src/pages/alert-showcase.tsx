import { Alert, AlertDescription, AlertTitle } from 'base-native/alert'
import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/alert.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function AlertShowcase() {
  const [isCardReplaced, setIsCardReplaced] = useState(false)

  function toggleCard() {
    setIsCardReplaced(isCardReplaced == false)
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <CrossFade name={String(isCardReplaced)}>
        <PaymentAlert isCardReplaced={isCardReplaced} />
      </CrossFade>

      <Button
        entrance="none"
        label={readButtonLabel(isCardReplaced)}
        onPress={toggleCard}
        variant={readButtonVariant(isCardReplaced)}
      />
    </ShowcaseSheet>
  )
}

interface PaymentAlertProps {
  isCardReplaced: boolean
}

function PaymentAlert({ isCardReplaced }: PaymentAlertProps) {
  if (isCardReplaced) {
    return (
      <Alert entrance="none">
        <AlertTitle>{copy.showcaseFixedTitle}</AlertTitle>
        <AlertDescription>{copy.showcaseFixedLine}</AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert entrance="none" variant="destructive">
      <AlertTitle>{copy.showcaseFailedTitle}</AlertTitle>
      <AlertDescription>{copy.showcaseFailedLine}</AlertDescription>
    </Alert>
  )
}

function readButtonLabel(isCardReplaced: boolean) {
  if (isCardReplaced) {
    return copy.showcaseUndo
  }

  return copy.showcaseUseCard
}

function readButtonVariant(isCardReplaced: boolean) {
  if (isCardReplaced) {
    return 'outline'
  }

  return 'primary'
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
})
