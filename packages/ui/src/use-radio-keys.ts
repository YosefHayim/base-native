import { type ComponentRef, useRef } from 'react'
import type { NativeSyntheticEvent, Pressable } from 'react-native'
import { useRightToLeft } from './use-right-to-left'

type RadioElement = ComponentRef<typeof Pressable>

interface RadioKeysSettings {
  // The ones that can be chosen, in the order they are shown.
  ids: readonly string[]
  chosenId: string | null
  onChoose: (id: string) => void
}

interface RadioParts {
  accessibilityRole: 'radio'
  'aria-checked': boolean
  tabIndex: 0 | -1
  ref: (element: RadioElement | null) => void
  onKeyDown: (event: NativeSyntheticEvent<{ key: string }>) => void
}

interface NeighborQuestion {
  ids: readonly string[]
  fromId: string
  step: 1 | -1
}

// Tab reaches a group once, and the arrow keys choose in it.
export function useRadioKeys({ ids, chosenId, onChoose }: RadioKeysSettings) {
  const isRightToLeft = useRightToLeft()
  const elements = useRef(new Map<string, RadioElement>())
  let tabStopId = ids[0]

  if (chosenId != null && ids.includes(chosenId)) {
    tabStopId = chosenId
  }

  function moveFrom(fromId: string, step: 1 | -1) {
    const nextId = readRadioNeighbor({ ids, fromId, step })

    if (nextId == null) {
      return
    }

    onChoose(nextId)
    elements.current.get(nextId)?.focus()
  }

  return function readRadioParts(id: string): RadioParts {
    let tabIndex: 0 | -1 = -1

    if (id == tabStopId) {
      tabIndex = 0
    }

    return {
      accessibilityRole: 'radio',
      'aria-checked': id == chosenId,
      tabIndex,
      ref: function keepElement(element) {
        if (element == null) {
          elements.current.delete(id)
          return
        }

        elements.current.set(id, element)
      },
      onKeyDown: function chooseWithArrows(event) {
        const step = readRadioStep(event.nativeEvent.key, isRightToLeft)

        if (step == null) {
          return
        }

        event.preventDefault()
        moveFrom(id, step)
      },
    }
  }
}

export function readRadioStep(
  key: string,
  isRightToLeft: boolean,
): 1 | -1 | null {
  if (key == 'ArrowDown') {
    return 1
  }

  if (key == 'ArrowUp') {
    return -1
  }

  if (key != 'ArrowLeft' && key != 'ArrowRight') {
    return null
  }

  const goesOn = (key == 'ArrowRight') != isRightToLeft

  if (goesOn) {
    return 1
  }

  return -1
}

// After the last one comes the first one again.
export function readRadioNeighbor({
  ids,
  fromId,
  step,
}: NeighborQuestion): string | null {
  const place = ids.indexOf(fromId)

  if (place == -1) {
    return ids[0] ?? null
  }

  const nextPlace = (place + step + ids.length) % ids.length

  return ids[nextPlace] ?? null
}
