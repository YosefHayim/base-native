import {
  Button,
  type ButtonStatus,
  type ButtonVariant,
} from 'base-native/button'
import { Icon } from 'base-native/icon'
import { useEffect, useState } from 'react'

import copy from '@/copy/button.json'

interface WorkingButtonProps {
  label: string
  loadingLabel: string
  endLabel: string
  ending: 'done' | 'failed'
  variant: ButtonVariant
}

export function WorkingButton({
  label,
  loadingLabel,
  endLabel,
  ending,
  variant,
}: WorkingButtonProps) {
  const [status, setStatus] = useState<ButtonStatus>('idle')

  useEffect(
    function answerAfterAMoment() {
      if (status != 'loading') {
        return
      }

      const answerTimer = setTimeout(function giveAnswer() {
        setStatus(ending)
      }, ANSWER_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(answerTimer)
      }
    },
    [ending, status],
  )

  function startWork() {
    setStatus('loading')
  }

  return (
    <Button
      doneLabel={endLabel}
      entrance="none"
      failedLabel={endLabel}
      label={label}
      loadingLabel={loadingLabel}
      onPress={startWork}
      status={status}
      variant={variant}
    />
  )
}

export function SyncingButton() {
  return (
    <Button
      entrance="none"
      icon={<Icon name="refresh" />}
      label={copy.syncLabel}
      size="icon"
      status="loading"
      variant="outline"
    />
  )
}

const ANSWER_MILLISECONDS = 1600
