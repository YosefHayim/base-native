import { useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { StatusButton } from 'touchmade/status-button'
import { TextField } from 'touchmade/text-field'
import { hasEmailShape } from 'touchmade-source/screens/email-address'

import copy from '@/copy/pricing.json'

import { focusSoon } from './focus-soon'
import { type JoinAnswer, waitingList } from './service'

type FormMoment = 'writing' | 'sending' | JoinAnswer

const words = copy.waitingList
const FORM_ID = 'waiting-list-form'
const ANSWER_ID = 'waiting-list-answer'
const EMAIL_FIELD = `#${FORM_ID} input`
const JOIN_BUTTON = `#${FORM_ID} button`

const FOCUS_AFTER: Record<JoinAnswer, string> = {
  'check-inbox': `#${ANSWER_ID}`,
  'wrong-email': EMAIL_FIELD,
  'too-many': JOIN_BUTTON,
  'full-today': JOIN_BUTTON,
  failed: JOIN_BUTTON,
}

export function WaitingListForm() {
  const [email, setEmail] = useState('')
  const [formMoment, setFormMoment] = useState<FormMoment>('writing')
  const robotTrap = useRef<HTMLInputElement>(null)

  const isSending = formMoment == 'sending'

  async function handleJoin() {
    if (hasEmailShape(email) == false) {
      showAnswer('wrong-email')

      return
    }

    setFormMoment('sending')

    const answer = await waitingList.join({
      listName: 'booking',
      email,
      robotTrap: robotTrap.current?.value ?? '',
    })

    showAnswer(answer)
  }

  // The keyboard and a screen reader go on where the answer needs them.
  function showAnswer(answer: JoinAnswer) {
    setFormMoment(answer)
    focusSoon(FOCUS_AFTER[answer])
  }

  function handleEmailChange(typedEmail: string) {
    setEmail(typedEmail)
    setFormMoment('writing')
  }

  function handleOtherAddress() {
    setEmail('')
    setFormMoment('writing')
    focusSoon(EMAIL_FIELD)
  }

  function joinWithEnter(event: { nativeEvent: { key: string } }) {
    if (isSending == false && event.nativeEvent.key == 'Enter') {
      void handleJoin()
    }
  }

  if (formMoment == 'check-inbox') {
    return (
      <View id={ANSWER_ID} role="status" style={styles.form} tabIndex={-1}>
        <View style={styles.answerTitle}>
          <Icon color={design.primaryInk} height={22} name="mail" width={22} />
          <Text style={styles.strong}>{words.inboxTitle}</Text>
        </View>
        <Text style={styles.answerLine}>
          {words.inboxLine.replace('{email}', email.trim())}
        </Text>
        <Button
          entrance="none"
          label={words.otherEmail}
          style={styles.otherButton}
          variant="outline"
          onPress={handleOtherAddress}
        />
      </View>
    )
  }

  let line = words.listLine
  let buttonLabel = words.join

  if (formMoment != 'writing' && formMoment != 'sending') {
    line = words.problems[formMoment]
  }

  if (formMoment == 'failed' || formMoment == 'too-many') {
    buttonLabel = words.tryAgain
  }

  const hasProblem = line != words.listLine

  return (
    <View id={FORM_ID} style={styles.form}>
      <View onKeyDown={joinWithEnter}>
        <TextField
          disabled={isSending}
          entrance="none"
          invalid={formMoment == 'wrong-email'}
          kind="email"
          label={words.emailLabel}
          placeholder={words.emailExample}
          value={email}
          onChangeText={handleEmailChange}
        />
      </View>

      <input
        ref={robotTrap}
        aria-hidden={true}
        autoComplete="off"
        name="website"
        style={trapLook}
        tabIndex={-1}
        type="text"
      />

      {isSending && (
        <StatusButton
          entrance="none"
          label={words.join}
          words={{ loading: words.sending }}
          status="loading"
          style={styles.button}
        />
      )}
      {isSending == false && (
        <Button
          entrance="none"
          label={buttonLabel}
          style={styles.button}
          onPress={handleJoin}
        />
      )}

      {hasProblem && (
        <Text accessibilityRole="alert" style={[styles.line, styles.problem]}>
          {line}
        </Text>
      )}
      {hasProblem == false && <Text style={styles.line}>{line}</Text>}
    </View>
  )
}

// Out of sight and out of reach of the Tab key. A robot reads only the code.
const trapLook = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  border: 0,
  opacity: 0,
  pointerEvents: 'none',
} as const

const styles = StyleSheet.create({
  // Every state is as tall as the form, so nothing around it moves.
  form: {
    minHeight: 160,
  },
  button: {
    alignSelf: 'stretch',
    marginTop: 12,
  },
  otherButton: {
    alignSelf: 'flex-start',
    marginTop: 'auto',
  },
  line: {
    marginTop: 12,
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  problem: {
    color: design.destructiveInk,
  },
  answerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  strong: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 26,
  },
  answerLine: {
    marginTop: 8,
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
})
