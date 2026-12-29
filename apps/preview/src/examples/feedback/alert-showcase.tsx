import { useState } from 'react'
import { Alert, AlertDescription, AlertTitle } from 'touchmade/alert'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'

import copy from '@/copy/alert.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function AlertShowcase() {
  const [isCardReplaced, setIsCardReplaced] = useState(false)

  function toggleCard() {
    setIsCardReplaced(isCardReplaced == false)
  }

  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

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
