import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button, type ButtonVariant } from 'touchmade/button'
import { ConfirmButton } from 'touchmade/confirm-button'
import { CountButton } from 'touchmade/count-button'
import { Icon } from 'touchmade/icon'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'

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
    <StatusButton
      words={{ finished: endLabel, failed: endLabel, loading: loadingLabel }}
      entrance="none"
      label={label}
      onPress={startWork}
      status={status}
      variant={variant}
    />
  )
}

export function SyncingButton() {
  return (
    <StatusButton
      entrance="none"
      icon={<Icon name="refresh" />}
      label={copy.syncLabel}
      size="icon"
      status="loading"
      variant="outline"
    />
  )
}

// The first try fails, so the reason can be seen. The second one works.
export function DeletePhotoButton() {
  const [status, setStatus] = useState<ButtonStatus>('idle')
  const [hasFailed, setHasFailed] = useState(false)

  useEffect(
    function answerAfterAMoment() {
      if (status != 'loading') {
        return
      }

      const answerTimer = setTimeout(function giveAnswer() {
        if (hasFailed) {
          setStatus('done')
          setHasFailed(false)
          return
        }

        setStatus('failed')
        setHasFailed(true)
      }, ANSWER_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(answerTimer)
      }
    },
    [hasFailed, status],
  )

  function deletePhoto() {
    setStatus('loading')
  }

  return (
    <ConfirmButton
      question={copy.deleteQuestion}
      words={{
        yes: copy.deleteYes,
        no: copy.deleteNo,
        finished: copy.deleteDone,
      }}
      entrance="none"
      failedReason={copy.deleteFailedReason}
      icon={
        <Icon
          color="destructiveForeground"
          height={16}
          name="delete"
          width={16}
        />
      }
      label={copy.deleteLabel}
      onPress={deletePhoto}
      onStatusChange={setStatus}
      status={status}
      variant="destructive"
    />
  )
}

export function LockedButton() {
  const [isLocked, setIsLocked] = useState(true)

  function changeLock() {
    setIsLocked(isLocked == false)
  }

  function pickLockLabel() {
    if (isLocked) {
      return copy.choosePhoto
    }

    return copy.chooseNone
  }

  return (
    <View style={styles.column}>
      <StatusButton
        disabled={isLocked}
        disabledReason={copy.lockedReason}
        entrance="none"
        icon={
          <Icon
            color="primaryForeground"
            height={16}
            name="upload"
            width={16}
          />
        }
        label={copy.shareLabel}
      />
      <Button
        entrance="none"
        label={pickLockLabel()}
        onPress={changeLock}
        size="sm"
        variant="ghost"
      />
    </View>
  )
}

export function CartButtons() {
  const [count, setCount] = useState(0)

  function addOne() {
    setCount(count + 1)
  }

  function takeOneOut() {
    setCount(count - 1)
  }

  return (
    <View style={styles.column}>
      <CountButton
        count={count}
        entrance="none"
        label={copy.cartLabel}
        onPress={addOne}
      />
      <Button
        disabled={count == 0}
        entrance="none"
        label={copy.cartTakeOut}
        onPress={takeOneOut}
        size="sm"
        variant="ghost"
      />
    </View>
  )
}

const ANSWER_MILLISECONDS = 1600

const styles = StyleSheet.create({
  column: {
    alignItems: 'center',
    gap: 24,
  },
})
