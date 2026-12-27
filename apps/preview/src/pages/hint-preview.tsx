import { Button } from 'base-native/button'
import { Hint } from 'base-native/hint'
import { useEffect, useState } from 'react'

import copy from '@/copy/hint.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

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

export function HintPreview() {
  useEffect(function installHintDesign() {
    installThemeColors()
  }, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.shownNote} title={copy.shownTitle}>
        <SampleCase api={copy.shownApi} name={copy.shownName} span="half">
          <ShownHint />
        </SampleCase>

        <SampleCase api={copy.hiddenApi} name={copy.hiddenName} span="half">
          <Hint entrance="none" message={copy.message} open={false}>
            <Button entrance="none" label={copy.button} variant="primary" />
          </Hint>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
