import type { EditorWriting } from './text-editors-changes'
import { isSpace } from './text-editors-letter-kinds'

export interface EditorHistory {
  past: readonly EditorWriting[]
  present: EditorWriting
  future: readonly EditorWriting[]
  // Letters typed one after another are undone together, word by word.
  isTypingWord: boolean
}

const MOST_STEPS = 200

export function startHistory(text: string): EditorHistory {
  // A browser's field counts every line end as one letter.
  const evenText = text.replaceAll('\r\n', '\n')
  const caret = evenText.length

  return {
    past: [],
    present: { text: evenText, start: caret, end: caret },
    future: [],
    isTypingWord: false,
  }
}

// The app may have put another text in: then the steps of the old one are gone.
export function followText(
  history: EditorHistory,
  text: string | undefined,
): EditorHistory {
  if (text == null || text.replaceAll('\r\n', '\n') == history.present.text) {
    return history
  }

  return startHistory(text)
}

export function recordTyping(
  history: EditorHistory,
  writing: EditorWriting,
): EditorHistory {
  const { present, isTypingWord } = history
  const typedLetter = writing.text.charAt(writing.start - 1)
  const isOneLetterMore = writing.text.length == present.text.length + 1
  const isTypingOn = isOneLetterMore && isSpace(typedLetter) == false

  if (isTypingOn && isTypingWord) {
    return { ...history, present: writing, future: [] }
  }

  return {
    past: addStep(history.past, present),
    present: writing,
    future: [],
    isTypingWord: isTypingOn,
  }
}

export function recordChange(
  history: EditorHistory,
  writing: EditorWriting,
): EditorHistory {
  if (writing.text == history.present.text) {
    return { ...history, present: writing }
  }

  return {
    past: addStep(history.past, history.present),
    present: writing,
    future: [],
    isTypingWord: false,
  }
}

export function moveCaret(
  history: EditorHistory,
  start: number,
  end: number,
): EditorHistory {
  return { ...history, present: { ...history.present, start, end } }
}

export function undo(history: EditorHistory): EditorHistory {
  const lastStep = history.past.at(-1)

  if (lastStep == null) {
    return history
  }

  return {
    past: history.past.slice(0, -1),
    present: lastStep,
    future: [history.present, ...history.future],
    isTypingWord: false,
  }
}

export function redo(history: EditorHistory): EditorHistory {
  const nextStep = history.future.at(0)

  if (nextStep == null) {
    return history
  }

  return {
    past: addStep(history.past, history.present),
    present: nextStep,
    future: history.future.slice(1),
    isTypingWord: false,
  }
}

function addStep(
  steps: readonly EditorWriting[],
  step: EditorWriting,
): readonly EditorWriting[] {
  return [...steps, step].slice(-MOST_STEPS)
}
