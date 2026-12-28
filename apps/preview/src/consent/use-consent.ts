import { useState } from 'react'

import { type PurposeId, purposeIds } from './purposes'

export type GivenAnswer = 'no' | 'ok' | 'some'

// What the banner shows, one after the other.
export type ConsentStep = 'question' | 'answered' | 'support' | 'leaving'

export type Consent = ReturnType<typeof useConsent>

interface ConsentSettings {
  savedIds: readonly PurposeId[]
  // Opened again from the end of the page: with its switches, and with a way
  // out that changes nothing.
  isReopened: boolean
  onAnswer: (acceptedIds: readonly PurposeId[]) => void
  // Says whether this is the one moment to ask for support.
  takeSupportMoment: () => boolean
}

// What a visitor can do with the banner. Nothing is accepted before somebody
// pressed.
export function useConsent({
  savedIds,
  isReopened,
  onAnswer,
  takeSupportMoment,
}: ConsentSettings) {
  const [step, setStep] = useState<ConsentStep>('question')
  const [answer, setAnswer] = useState<GivenAnswer | null>(null)
  const [isSettingsOpen, setIsSettingsOpen] = useState(isReopened)
  const [switchedIds, setSwitchedIds] = useState(savedIds)

  const hasSwitched = purposeIds.some(function isDifferent(purposeId) {
    return switchedIds.includes(purposeId) != savedIds.includes(purposeId)
  })

  function give(givenAnswer: GivenAnswer, acceptedIds: readonly PurposeId[]) {
    setSwitchedIds(acceptedIds)
    setIsSettingsOpen(false)
    setAnswer(givenAnswer)
    setStep('answered')
    onAnswer(acceptedIds)
  }

  function sayNo() {
    give('no', [])
  }

  function sayOk() {
    give('ok', purposeIds)
  }

  function saveChoice() {
    if (switchedIds.length == 0) {
      sayNo()

      return
    }

    give('some', switchedIds)
  }

  function toggleSettings() {
    setIsSettingsOpen(isSettingsOpen == false)
  }

  function togglePurpose(purposeId: PurposeId) {
    if (switchedIds.includes(purposeId) == false) {
      setSwitchedIds([...switchedIds, purposeId])

      return
    }

    const otherIds = switchedIds.filter(function isOther(switchedId) {
      return switchedId != purposeId
    })

    setSwitchedIds(otherIds)
  }

  function close() {
    setStep('leaving')
  }

  // There was time to read what the banner says now.
  function goOn() {
    if (step == 'answered' && answer == 'ok' && takeSupportMoment()) {
      setStep('support')

      return
    }

    close()
  }

  return {
    step,
    answer,
    isSettingsOpen,
    switchedIds,
    hasSwitched,
    sayNo,
    sayOk,
    saveChoice,
    toggleSettings,
    togglePurpose,
    goOn,
    close,
  }
}
