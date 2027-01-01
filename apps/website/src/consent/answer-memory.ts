import { useSyncExternalStore } from 'react'

import {
  readAnswerNote,
  type VisitorAnswer,
  writeAnswerNote,
} from './answer-rules'
import { PURPOSES_EDITION, type PurposeId } from './purposes'

const ANSWER_NOTE = 'touchmade-consent'

const listeners = new Set<() => void>()

let currentAnswer: VisitorAnswer | null = null

export function useVisitorAnswer(): VisitorAnswer | null {
  return useSyncExternalStore(followAnswer, readAnswer, readBuiltPageAnswer)
}

// A browser can block its storage. Then the answer counts until the page is
// closed, and the next visit asks again.
export function keepAnswer(acceptedIds: readonly PurposeId[]) {
  currentAnswer = {
    edition: PURPOSES_EDITION,
    answeredAt: Date.now(),
    acceptedIds,
  }

  // The older answer goes first. A full storage can refuse the new one, and then
  // an older OK must not come back at the next visit.
  try {
    window.localStorage.removeItem(ANSWER_NOTE)
    window.localStorage.setItem(ANSWER_NOTE, writeAnswerNote(currentAnswer))
  } catch (error) {
    console.warn('The answer about cookies was not kept.', error)
  }

  tellListeners()
}

function readAnswer(): VisitorAnswer | null {
  if (currentAnswer == null) {
    currentAnswer = readKeptAnswer()
  }

  return currentAnswer
}

function readBuiltPageAnswer() {
  return null
}

function readKeptAnswer(): VisitorAnswer | null {
  try {
    return readAnswerNote(window.localStorage.getItem(ANSWER_NOTE))
  } catch (error) {
    console.warn('The answer about cookies could not be read.', error)

    return null
  }
}

function followAnswer(showNewAnswer: () => void) {
  listeners.add(showNewAnswer)
  window.addEventListener('storage', readAnswerOfOtherTab)
  window.addEventListener('pageshow', readAnswerAfterReturn)

  return function stopFollowing() {
    listeners.delete(showNewAnswer)
    window.removeEventListener('storage', readAnswerOfOtherTab)
    window.removeEventListener('pageshow', readAnswerAfterReturn)
  }
}

// The Back button can wake a page that slept while another tab said no.
function readAnswerAfterReturn(event: PageTransitionEvent) {
  if (event.persisted) {
    currentAnswer = readKeptAnswer()
    tellListeners()
  }
}

// A no in one tab is a no in all of them.
function readAnswerOfOtherTab(event: StorageEvent) {
  const isAboutAnswer = event.key == ANSWER_NOTE || event.key == null

  if (isAboutAnswer) {
    currentAnswer = readKeptAnswer()
    tellListeners()
  }
}

function tellListeners() {
  for (const showNewAnswer of listeners) {
    showNewAnswer()
  }
}
