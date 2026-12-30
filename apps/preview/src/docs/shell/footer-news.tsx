import { type KeyboardEvent, useRef, useState } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { hasEmailShape } from 'touchmade/email-address'
import { StatusButton } from 'touchmade/status-button'
import { TextField } from 'touchmade/text-field'
import en from '@/en.json'
import { waitingListLinks } from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'
import { type JoinAnswer, waitingList } from '@/pricing/waiting-list/service'
import { isOnSale } from '@/sale/checkout-link'
import { readFooterNewsLine } from '@/sale/words'

type NewsMoment = 'writing' | 'empty' | 'sending' | 'offline' | JoinAnswer

// Someone can type before the page works. React would empty the field then, so
// it starts with what is already there.
function readTypedEmail() {
  if (typeof document == 'undefined') {
    return ''
  }

  const field = document.querySelector<HTMLInputElement>(
    '#footer-news input[type=email]',
  )

  return field?.value ?? ''
}

// The newsletter at the end of every page. The server never tells whether an
// address is on the list already, so the answer after sending covers both.
export function FooterNews() {
  const [email, setEmail] = useState(readTypedEmail)
  const [newsMoment, setNewsMoment] = useState<NewsMoment>('writing')
  const robotTrapRef = useRef<HTMLInputElement>(null)

  async function handleJoin() {
    if (newsMoment == 'sending') {
      return
    }

    if (email.trim() == '') {
      setNewsMoment('empty')
      return
    }

    if (hasEmailShape(email) == false) {
      setNewsMoment('wrong-email')
      return
    }

    setNewsMoment('sending')

    const answer = await waitingList.join({
      listName: 'newsletter',
      email,
      robotTrap: robotTrapRef.current?.value ?? '',
    })

    if (answer == 'failed' && navigator.onLine == false) {
      setNewsMoment('offline')
      return
    }

    setNewsMoment(answer)
  }

  function handleEmailChange(typedEmail: string) {
    setEmail(typedEmail)
    setNewsMoment('writing')
  }

  // The field would lose the focus on Enter, and then nobody can correct it.
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key == 'Enter' && event.target instanceof HTMLInputElement) {
      event.preventDefault()
      event.stopPropagation()
      handleJoin()
    }
  }

  // The form is made of the website's own tags.
  if (Platform.OS != 'web') {
    return null
  }

  const isRefused = newsMoment == 'empty' || newsMoment == 'wrong-email'
  const isProblem =
    newsMoment != 'writing' &&
    newsMoment != 'sending' &&
    newsMoment != 'check-inbox'
  let buttonStatus: 'idle' | 'loading' = 'idle'

  if (newsMoment == 'sending') {
    buttonStatus = 'loading'
  }

  const answer = en.footerNewsAnswers[newsMoment].replace(
    '{email}',
    email.trim(),
  )

  return (
    <View id="footer-news" style={styles.news}>
      <View style={styles.words}>
        <Text accessibilityRole="header" aria-level={2} style={styles.title}>
          {en.footerNewsTitle}
        </Text>
        <Text style={styles.line}>{readFooterNewsLine(isOnSale)}</Text>
        <LegalLinks links={waitingListLinks} />
      </View>

      <form noValidate onKeyDownCapture={handleKeyDown} style={formLook}>
        <View style={styles.fieldRow}>
          <TextField
            entrance="none"
            invalid={isRefused}
            kind="email"
            label={en.footerNewsField}
            placeholder={en.footerNewsExample}
            style={styles.field}
            value={email}
            onChangeText={handleEmailChange}
          />
          <StatusButton
            entrance="none"
            label={en.footerNewsJoin}
            words={{ loading: en.footerNewsSending }}
            status={buttonStatus}
            onPress={handleJoin}
          />
        </View>

        <input
          ref={robotTrapRef}
          aria-hidden
          autoComplete="off"
          name="website"
          style={trapLook}
          tabIndex={-1}
          type="text"
        />

        <View aria-live="polite" style={styles.answerRoom}>
          <Text style={[styles.answer, isProblem && styles.problem]}>
            {answer}
          </Text>
        </View>
      </form>
    </View>
  )
}

const formLook = {
  flexGrow: 1,
  flexShrink: 1,
  flexBasis: 320,
  maxWidth: 480,
  margin: 0,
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
  news: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 24,
    marginBottom: 32,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  words: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 280,
    gap: 8,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 26,
  },
  line: {
    maxWidth: 440,
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
  fieldRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: 10,
  },
  field: {
    flexGrow: 1,
    flexBasis: 200,
  },
  // Four lines, the longest answer on a narrow phone, so the footer never grows.
  answerRoom: {
    minHeight: 80,
    marginTop: 8,
  },
  answer: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  problem: {
    color: design.destructiveInk,
  },
})
