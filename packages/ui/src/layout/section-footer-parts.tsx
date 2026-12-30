// How a section footer works. How it looks is in section-footer.tsx.
import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import type { ButtonStatus } from '../buttons/status-button'
import type { SharedWords, SomeWords } from '../design/language'
import { focusFirstButton } from '../device/undo-focus'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useShare } from '../hooks/use-spring'
import { useWords } from '../hooks/use-words'
import type { IconName } from '../icons/icon'
import type { EntrancePreset } from '../motion/entrance'
import {
  listChangeIds,
  pickFooterView,
  type SectionFooterChange,
} from './section-footer-changes'

export type { SectionFooterChange }

interface SectionFooterWords extends Pick<SharedWords, 'undo' | 'tryAgain'> {
  changes: (count: number) => string
  save: string
  saved: string
  notSaved: string
  undoAll: string
  undoChange: (label: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    sectionFooter: SectionFooterWords
  }
}

export const englishWords = {
  changes(count: number) {
    if (count == 1) {
      return '1 change'
    }

    return `${count} changes`
  },
  save: 'Save',
  saved: 'Saved',
  notSaved: 'Not saved, please try again',
  // Only heard, with a screen reader.
  undoAll: 'Undo all changes',
  undoChange(label: string) {
    return `Undo ${label}`
  },
}

export interface SectionFooterProps {
  changes: readonly SectionFooterChange[]
  // One id from the list, or every id for "undo all".
  onUndo: (changeIds: readonly string[]) => void
  onSave: () => ScreenAnswer | Promise<ScreenAnswer>
  // Stands here while nothing is changed, such as who saved last.
  note?: string
  words?: SomeWords<SectionFooterWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TurningArrowProps {
  isListOpen: boolean
  children: ReactNode
}

const SAVED_MILLISECONDS = 1600

export function useSectionFooter({
  changes,
  onUndo,
  onSave,
  words: passedWords,
}: SectionFooterProps) {
  const words = useWords('sectionFooter', englishWords, passedWords)
  const barRef = useRef<ViewInstance | null>(null)
  const [isListOpen, setIsListOpen] = useState(false)
  const [hasJustSaved, setHasJustSaved] = useState(false)
  const [shownChanges, setShownChanges] = useState(changes)
  const { isSending, problem, clearProblem, send } = useScreenSend(
    words.notSaved,
  )

  const view = pickFooterView({
    changeCount: changes.length,
    isSaving: isSending,
    hasJustSaved,
  })

  // While the bar leaves, it keeps the last changes instead of an empty line.
  if (changes.length > 0 && changes != shownChanges) {
    setShownChanges(changes)
  }

  if (isListOpen && (view != 'changed' || changes.length == 1)) {
    setIsListOpen(false)
  }

  useEffect(
    function sinkAfterAMoment() {
      if (hasJustSaved == false) {
        return
      }

      const moment = setTimeout(function forgetGoodNews() {
        setHasJustSaved(false)
      }, SAVED_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(moment)
      }
    },
    [hasJustSaved],
  )

  async function askAppToSave() {
    const foundProblem = await onSave()

    if (foundProblem == null) {
      setHasJustSaved(true)
    }

    return foundProblem
  }

  function save() {
    setHasJustSaved(false)
    void send(askAppToSave)
  }

  function undoAll() {
    clearProblem()
    onUndo(listChangeIds(changes))
  }

  function undoOne(changeId: string) {
    clearProblem()
    onUndo([changeId])
    // The pressed row leaves, and the keyboard goes on from the bar.
    focusFirstButton(barRef.current)
  }

  function toggleList() {
    setIsListOpen(isListOpen == false)
  }

  let undoWords = words.undoAll
  let saveWords = words.save
  let saveStatus: ButtonStatus = 'idle'
  let spokenWords = ''

  if (shownChanges.length <= 1) {
    undoWords = words.undo
  }

  if (isSending) {
    saveStatus = 'loading'
  }

  if (view == 'changed') {
    spokenWords = words.changes(shownChanges.length)
  }

  if (view == 'saved') {
    spokenWords = words.saved
  }

  if (problem != null) {
    saveWords = words.tryAgain
    spokenWords = problem.message
  }

  // The bar keeps its changes while it leaves without saving.
  let sheetName = 'changed'

  if (view == 'saved') {
    sheetName = 'saved'
  }

  return {
    barRef,
    view,
    sheetName,
    changes: shownChanges,
    isListOpen,
    isSending,
    problem,
    savedWords: words.saved,
    saveWords,
    saveStatus,
    undoWords,
    spokenWords,
    save,
    undoAll,
    undoOne,
    toggleList,
  }
}

export function useSectionFooterWords() {
  return useWords('sectionFooter', englishWords)
}

// The arrow from the old value to the new one, the way the app is read.
export function useReadingArrow(): IconName {
  const isRightToLeft = useRightToLeft()

  if (isRightToLeft) {
    return 'arrow-left'
  }

  return 'arrow-right'
}

// Turns half way round while the list is open.
export function TurningArrow({ isListOpen, children }: TurningArrowProps) {
  const turn = useShare(isListOpen, 'front')

  return (
    <View style={{ transform: [{ rotate: `${turn * 180}deg` }] }}>
      {children}
    </View>
  )
}
