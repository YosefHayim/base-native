import { useState } from 'react'
import { Button } from 'touchmade/button'
import { Shredder } from 'touchmade/shredder'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { Letter } from './paper'
import copy from './words.json'

export function ShredderShowcase() {
  const [isShredded, setIsShredded] = useState(false)

  function printAgain() {
    setIsShredded(false)
  }

  return (
    <ShowcaseSheet>
      <Shredder
        label={copy.showcase.paperTitle}
        onShreddedChange={setIsShredded}
        shredded={isShredded}
      >
        <Letter />
      </Shredder>

      <Button
        disabled={isShredded == false}
        entrance="none"
        label={copy.showcase.again}
        onPress={printAgain}
        size="sm"
        variant="outline"
      />
    </ShowcaseSheet>
  )
}
