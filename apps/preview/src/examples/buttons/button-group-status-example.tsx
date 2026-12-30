import { useEffect, useState } from 'react'
import { Button } from 'touchmade/button'
import { ButtonGroup } from 'touchmade/button-group'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'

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
      <StatusButton
        words={{ finished: copy.archived, loading: copy.archiving }}
        entrance="none"
        label={copy.leading}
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
