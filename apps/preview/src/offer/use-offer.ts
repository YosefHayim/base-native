import { useState } from 'react'
import { hasEmailShape } from 'touchmade-source/screens/email-address'
import { suggestEmail } from 'touchmade-source/screens/email-typo'

import type { SavedAnswer } from './save-email'

export type OfferStep =
  'offer' | 'wrong' | 'sending' | 'failed' | 'joined' | 'already'

type OfferPresence = 'away' | 'open' | 'leaving' | 'closed'

export type Offer = ReturnType<typeof useOffer>

// What the ticket shows and what the visitor can do with it. Who uses it says
// when it arrives and how an email is saved.
export function useOffer(saveEmail: (email: string) => Promise<SavedAnswer>) {
  const [presence, setPresence] = useState<OfferPresence>('away')
  const [step, setStep] = useState<OfferStep>('offer')
  const [email, setEmail] = useState('')

  function changeEmail(typedEmail: string) {
    setEmail(typedEmail)
    setStep('offer')
  }

  async function save(chosenEmail: string) {
    if (step == 'sending') {
      return
    }

    const trimmedEmail = chosenEmail.trim()
    const looksRight =
      hasEmailShape(trimmedEmail) && suggestEmail(trimmedEmail) == null

    setEmail(trimmedEmail)

    if (looksRight == false) {
      setStep('wrong')

      return
    }

    setStep('sending')

    try {
      const answer = await saveEmail(trimmedEmail)

      setStep(answer)
    } catch (error) {
      console.warn('The email of the offer was not saved.', error)
      setStep('failed')
    }
  }

  function open() {
    if (step == 'joined') {
      setStep('already')
    }

    setPresence('open')
  }

  function close() {
    if (presence == 'open') {
      setPresence('leaving')
    }
  }

  function finishLeaving() {
    setPresence('closed')
  }

  // On another visit: only the tab at the edge, with the email of last time.
  function showTab(savedEmail: string | null) {
    if (savedEmail != null) {
      setEmail(savedEmail)
      setStep('already')
    }

    setPresence('closed')
  }

  function showStep(shownStep: OfferStep, shownEmail: string) {
    setEmail(shownEmail)
    setStep(shownStep)
    setPresence('open')
  }

  return {
    presence,
    step,
    email,
    isSaved: step == 'joined' || step == 'already',
    changeEmail,
    save,
    open,
    close,
    finishLeaving,
    showTab,
    showStep,
  }
}
