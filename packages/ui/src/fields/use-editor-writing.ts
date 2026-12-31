import { useEffect, useRef, useState } from 'react'
import type {
  TextInputChangeEvent,
  TextInputInstance,
  TextInputSelectionChangeEvent,
} from 'react-native'

import { readTypedCaret } from './number-field/frame'
import {
  continueList,
  type EditorWriting,
  isReturnPressed,
  putLink,
  readPastedAddress,
} from './text-editors/changes'
import {
  type EditorHistory,
  followText,
  moveCaret,
  recordChange,
  recordTyping,
  redo,
  startHistory,
  undo,
} from './text-editors/history'
import { readFieldText, showBullets } from './text-editors/pieces'

interface PlacedChoice {
  start: number
  end: number
}

interface EditorText {
  value: string | undefined
  defaultValue: string
  onChangeText: ((text: string) => void) | undefined
}

// Holds the text, the chosen words and every step back.
export function useEditorWriting({
  value,
  defaultValue,
  onChangeText,
}: EditorText) {
  const fieldRef = useRef<TextInputInstance>(null)
  const [storedHistory, setStoredHistory] = useState(function openText() {
    return startHistory(value ?? defaultValue)
  })
  const history = followText(storedHistory, value)

  // A phone can send two events before the next drawing.
  const latestHistory = useRef(history)

  // Some phones move the caret first and send the pasted text after that. Then
  // the words it replaced are only known from here.
  const lastChoice = useRef<PlacedChoice | null>(null)

  // Only set right after a button changed the text. The field moves freely else.
  const [placedChoice, setPlacedChoice] = useState<PlacedChoice | null>(null)

  // The app gave another text, or didn't take the last change.
  if (history != storedHistory) {
    setStoredHistory(history)
  }

  useEffect(
    function followTheApp() {
      latestHistory.current = history
    },
    [history],
  )

  function keep(nextHistory: EditorHistory) {
    const oldText = latestHistory.current.present.text
    const newText = nextHistory.present.text

    latestHistory.current = nextHistory
    setStoredHistory(nextHistory)

    if (newText != oldText) {
      onChangeText?.(newText)
    }
  }

  function keepAndShow(nextHistory: EditorHistory) {
    const { start, end } = nextHistory.present

    keep(nextHistory)
    setPlacedChoice({ start, end })
  }

  function handleChange(event: TextInputChangeEvent) {
    const fieldText = event.nativeEvent.text
    const before = latestHistory.current
    const caret = readTypedCaret(event, {
      text: showBullets(before.present.text),
      caret: before.present.end,
    })
    const text = readFieldText(before.present.text, fieldText)
    const typed: EditorWriting = { text, start: caret, end: caret }
    const typedHistory = recordTyping(before, typed)
    const earlierChoice = { ...before.present, ...lastChoice.current }

    for (const chosen of [before.present, earlierChoice]) {
      const pastedAddress = readPastedAddress(chosen, typed)

      if (pastedAddress != null) {
        const linked = putLink(chosen, pastedAddress)

        keepAndShow(recordChange(typedHistory, linked))
        return
      }
    }

    if (isReturnPressed(before.present, typed)) {
      const continued = continueList(typed)

      if (continued.text != typed.text) {
        keepAndShow(recordChange(typedHistory, continued))
        return
      }
    }

    // A dash just became a bullet. A browser then forgets where the caret was.
    if (showBullets(text) != fieldText) {
      keepAndShow(typedHistory)
      return
    }

    keep(typedHistory)
    setPlacedChoice(null)
  }

  function handleSelectionChange(event: TextInputSelectionChangeEvent) {
    const { start, end } = event.nativeEvent.selection
    const { present } = latestHistory.current

    if (start != present.start || end != present.end) {
      lastChoice.current = { start: present.start, end: present.end }
      keep(moveCaret(latestHistory.current, start, end))
      setPlacedChoice(null)
    }
  }

  // Changes the writing from outside the field, then goes on writing there.
  function change(changeWriting: (writing: EditorWriting) => EditorWriting) {
    const { current } = latestHistory

    keepAndShow(recordChange(current, changeWriting(current.present)))
    fieldRef.current?.focus()
  }

  function stepBack() {
    keepAndShow(undo(latestHistory.current))
    fieldRef.current?.focus()
  }

  function stepForward() {
    keepAndShow(redo(latestHistory.current))
    fieldRef.current?.focus()
  }

  return {
    fieldRef,
    placedChoice,
    writing: history.present,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    handleChange,
    handleSelectionChange,
    change,
    stepBack,
    stepForward,
  }
}
