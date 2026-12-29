import { useState } from 'react'
import { Button } from 'touchmade/button'
import { GiftCard } from 'touchmade/gift-card'

import copy from '@/copy/gift-card.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function GiftCardShowcase() {
  const [isOpen, setIsOpen] = useState(false)

  function tieAgain() {
    setIsOpen(false)
  }

  return (
    <ShowcaseSheet>
      <GiftCard
        amount={5000}
        code={copy.code}
        currency="USD"
        entrance="none"
        from={copy.from}
        locale={copy.locale}
        message={copy.message}
        open={isOpen}
        to={copy.to}
        onOpenChange={setIsOpen}
      />

      <Button
        disabled={isOpen == false}
        entrance="none"
        label={copy.scratchHint}
        variant="outline"
        onPress={tieAgain}
      />
    </ShowcaseSheet>
  )
}
