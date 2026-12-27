import { Button, type ButtonStatus } from 'base-native/button'
import { ButtonGroup } from 'base-native/button-group'
import { useEffect, useState } from 'react'

import copy from '@/copy/button-group.json'

interface ButtonGroupWithStatusProps {
  onArchive?: () => void
  onReport?: () => void
}

export function ButtonGroupWithStatus({
  onArchive,
  onReport,
}: ButtonGroupWithStatusProps) {
  const [status, setStatus] = useState<ButtonStatus>('idle')

  useEffect(
    function answerAfterAMoment() {
      if (status != 'loading') {
        return
      }

      const answerTimer = setTimeout(function finish() {
        setStatus('done')
      }, ANSWER_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(answerTimer)
      }
    },
    [status],
  )

  function archive() {
    setStatus('loading')
    onArchive?.()
  }

  function report() {
    onReport?.()
  }

  return (
    <ButtonGroup entrance="none">
      <Button
        doneLabel={copy.archived}
        entrance="none"
        label={copy.leading}
        loadingLabel={copy.archiving}
        onPress={archive}
        status={status}
        variant="outline"
      />
      <Button
        entrance="none"
        label={copy.trailing}
        onPress={report}
        variant="outline"
      />
    </ButtonGroup>
  )
}

const ANSWER_MILLISECONDS = 1600
