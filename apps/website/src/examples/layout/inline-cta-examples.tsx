import { useRef, useState } from 'react'
import { InlineCta } from 'touchmade/inline-cta'
import { TextField } from 'touchmade/text-field'
import copy from '@/copy/inline-cta.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

// Milliseconds. As long as a phone needs to save two tickets.
const SAVING_TIME = 1400

function GuestPrompt() {
  const [guestName, setGuestName] = useState('')

  function forgetGuest() {
    setGuestName('')
  }

  return (
    <InlineCta
      actionLabel={copy.guestAction}
      description={copy.guestDescription}
      disabled={guestName.trim() == ''}
      doneLabel={copy.guestDone.replace('{name}', guestName.trim())}
      entrance="none"
      icon="person-add"
      onUndo={forgetGuest}
      title={copy.guestTitle}
    >
      <TextField
        label={copy.guestField}
        onChangeText={setGuestName}
        placeholder={copy.guestPlaceholder}
        value={guestName}
      />
    </InlineCta>
  )
}

function EmailPrompt() {
  const [typedAddress, setTypedAddress] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [hasPressed, setHasPressed] = useState(false)

  const address = typedAddress.trim()
  const isComplete = isCompleteAddress(address)
  let failedLabel = copy.emailNotSent

  if (isComplete == false) {
    failedLabel = copy.emailIncomplete
  }

  async function sendDates() {
    setHasPressed(true)

    if (isComplete == false) {
      throw new Error('The address is not complete')
    }

    setIsSending(true)
    await waitForSaving()
    setIsSending(false)
  }

  return (
    <InlineCta
      actionLabel={copy.emailAction}
      description={copy.emailDescription}
      disabled={address == ''}
      doneLabel={copy.emailDone.replace('{address}', address)}
      entrance="none"
      words={{ failed: failedLabel }}
      icon="mail"
      onAction={sendDates}
      title={copy.emailTitle}
    >
      <TextField
        disabled={isSending}
        invalid={hasPressed && isComplete == false}
        kind="email"
        label={copy.emailField}
        onChangeText={setTypedAddress}
        placeholder={copy.emailPlaceholder}
        value={typedAddress}
      />
    </InlineCta>
  )
}

function MovePrompt() {
  const tries = useRef(0)

  async function moveEvening() {
    await waitForSaving()
    tries.current += 1

    if (tries.current == 1) {
      throw new Error('The first try of this example fails on purpose')
    }
  }

  return (
    <InlineCta
      actionLabel={copy.moveAction}
      description={copy.moveDescription}
      doneLabel={copy.moveDone}
      entrance="none"
      icon="calendar"
      onAction={moveEvening}
      onClose={keepFriday}
      title={copy.moveTitle}
    />
  )
}

export function InlineCtaExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.guestApi} name={copy.guestName} span="full">
          <GuestPrompt />
        </ExampleCase>

        <ExampleCase api={copy.emailApi} name={copy.emailName} span="full">
          <EmailPrompt />
        </ExampleCase>

        <ExampleCase api={copy.saveApi} name={copy.saveName} span="full">
          <InlineCta
            actionLabel={copy.saveAction}
            description={copy.saveDescription}
            doneLabel={copy.saveDone}
            entrance="none"
            onAction={waitForSaving}
            onUndo={removeTickets}
            title={copy.saveTitle}
          />
        </ExampleCase>

        <ExampleCase api={copy.moveApi} name={copy.moveName} span="half">
          <MovePrompt />
        </ExampleCase>

        <ExampleCase
          api={copy.answeredApi}
          name={copy.answeredName}
          span="half"
        >
          <InlineCta
            actionLabel={copy.answeredAction}
            defaultDone={true}
            doneLabel={copy.answeredDone}
            entrance="none"
            title={copy.answeredTitle}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function waitForSaving() {
  return new Promise<void>(function finishLater(finish) {
    setTimeout(finish, SAVING_TIME)
  })
}

// Only the shape. Whether the mailbox exists is known once the email arrives.
function isCompleteAddress(address: string) {
  const [mailbox, ending = '', ...rest] = address.split('@')

  return (
    mailbox != '' &&
    rest.length == 0 &&
    ending.includes('.') &&
    ending.startsWith('.') == false &&
    ending.endsWith('.') == false
  )
}

// The page has nothing to take back or to remember.
function removeTickets() {}

function keepFriday() {}
