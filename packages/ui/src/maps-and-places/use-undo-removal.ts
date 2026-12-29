import { useEffect, useEffectEvent, useState } from 'react'
import { useUndoSeconds } from '../hooks/use-undo-hold'

type Removal = 'waiting' | 'gone'

interface UndoRemovalSettings {
  undoSeconds: number
  // Runs when the time to undo is over, or when the screen is left before.
  onRemove: (id: string) => Promise<void> | void
  onFail: (id: string) => void
}

// A removed row waits for a moment, so it can be brought back.
export function useUndoRemoval({
  undoSeconds,
  onRemove,
  onFail,
}: UndoRemovalSettings) {
  const [removals, setRemovals] = useState<Record<string, Removal>>({})
  // Rows with somebody on them. Their time to undo stands still.
  const [heldIds, setHeldIds] = useState<readonly string[]>([])
  const [failedId, setFailedId] = useState<string | null>(null)
  const undoMilliseconds = useUndoSeconds(undoSeconds) * 1000

  const waitingIds = Object.keys(removals).filter(function isWaitingId(id) {
    return removals[id] == 'waiting'
  })

  function changeRemoval(id: string, removal: Removal | null) {
    setRemovals(function writeRemoval(removalsBefore) {
      const { [id]: _before, ...otherRemovals } = removalsBefore

      if (removal == null) {
        return otherRemovals
      }

      return { ...otherRemovals, [id]: removal }
    })
  }

  function startRemoving(id: string) {
    setFailedId(null)
    changeRemoval(id, 'waiting')
  }

  function bringBack(id: string) {
    changeRemoval(id, null)
  }

  async function removeForGood(id: string) {
    changeRemoval(id, 'gone')

    try {
      await onRemove(id)
    } catch {
      changeRemoval(id, null)
      setFailedId(id)
      onFail(id)
    }
  }

  function changeHold(id: string, isHeld: boolean) {
    setHeldIds(function writeHold(idsBefore) {
      const otherIds = idsBefore.filter(function isOther(heldId) {
        return heldId != id
      })

      if (isHeld) {
        return [...otherIds, id]
      }

      return otherIds
    })
  }

  const removeWhatWaits = useEffectEvent(function removeWhatWaits() {
    for (const id of waitingIds) {
      removeForGood(id)
    }
  })

  useEffect(function finishWhenLeaving() {
    return function leave() {
      removeWhatWaits()
    }
  }, [])

  return {
    removals,
    waitingIds,
    heldIds,
    failedId,
    undoMilliseconds,
    startRemoving,
    bringBack,
    removeForGood,
    changeHold,
  }
}
