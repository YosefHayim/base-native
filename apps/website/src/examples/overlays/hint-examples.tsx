import { useEffect, useState } from 'react'
import { Button } from 'touchmade/button'
import { Hint } from 'touchmade/hint'

import copy from '@/copy/hint.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

installThemeColors()

function ShownHint() {
  const [isShown, setIsShown] = useState(true)

  function handleShownChange(nextShown: boolean) {
    setIsShown(nextShown)
  }

  return (
    <Hint
      entrance="none"
      message={copy.message}
      open={isShown}
      onOpenChange={handleShownChange}
    >
      <Button entrance="none" label={copy.button} variant="primary" />
    </Hint>
  )
}

export function HintExamples() {
  useEffect(function installHintDesign() {
    installThemeColors()
  }, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.shownNote} title={copy.shownTitle}>
        <ExampleCase api={copy.shownApi} name={copy.shownName} span="half">
          <ShownHint />
        </ExampleCase>

        <ExampleCase api={copy.hiddenApi} name={copy.hiddenName} span="half">
          <Hint entrance="none" message={copy.message} open={false}>
            <Button entrance="none" label={copy.button} variant="primary" />
          </Hint>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
