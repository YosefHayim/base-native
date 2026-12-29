import { useState } from 'react'
import { Button } from 'touchmade/button'
import { StackedMeter } from 'touchmade/stacked-meter'

import copy from '@/copy/stacked-meter.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const PHONE_GIGABYTES = 256

export function StackedMeterShowcase() {
  const [isTrashEmpty, setIsTrashEmpty] = useState(false)
  const [chosenId, setChosenId] = useState<string | null>(null)
  let buttonLabel = copy.emptyTrash

  if (isTrashEmpty) {
    buttonLabel = copy.putBack
  }

  const parts = copy.storage.map(function describePart(part) {
    if (isTrashEmpty && part.id == 'trash') {
      return { ...part, amount: 0 }
    }

    return part
  })

  function toggleTrash() {
    setIsTrashEmpty(isTrashEmpty == false)
    setChosenId(null)
  }

  return (
    <ShowcaseSheet>
      <StackedMeter
        entrance="none"
        formatAmount={writeGigabytes}
        label={copy.storageLabel}
        parts={parts}
        total={PHONE_GIGABYTES}
        value={chosenId}
        onValueChange={setChosenId}
      />

      <Button
        entrance="none"
        label={buttonLabel}
        size="lg"
        variant="secondary"
        onPress={toggleTrash}
      />
    </ShowcaseSheet>
  )
}

export function writeGigabytes(amount: number): string {
  const roundedAmount = Math.round(amount * 10) / 10

  return copy.gigabytes.replace('{amount}', String(roundedAmount))
}
