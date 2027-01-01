import { useRouter } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import words from '@/copy/waiting-list.json'
import { focusSoon } from '@/pricing/waiting-list/focus-soon'
import {
  type ConfirmAnswer,
  type LeaveAnswer,
  waitingList,
} from '@/pricing/waiting-list/service'

type ListMoment = 'asking' | 'sending' | ConfirmAnswer | LeaveAnswer

const ANSWER_ID = 'waiting-list-answer'

// The links in our emails lead here, to join and to leave. Mail scanners open
// links by themselves, so nothing happens before somebody presses a button.
export function WaitingListScreen() {
  const router = useRouter()
  const [listMoment, setListMoment] = useState<ListMoment>('asking')

  const { title, line } = words.moments[listMoment]
  const canChoose = listMoment == 'asking' || listMoment == 'failed'

  async function handleJoin() {
    setListMoment('sending')

    const answer = await waitingList.confirm(readConfirmCode())

    showAnswer(answer)
  }

  async function handleLeave() {
    setListMoment('sending')

    const answer = await waitingList.leave(readConfirmCode())

    showAnswer(answer)
  }

  // The pressed button is gone, so the keyboard goes on from the answer.
  function showAnswer(answer: ConfirmAnswer | LeaveAnswer) {
    setListMoment(answer)
    focusSoon(`#${ANSWER_ID}`)
  }

  // Only a new page load goes down to the form. The router stays at the top.
  function openNewsletter() {
    window.location.assign('/#footer-news')
  }

  function openPricing() {
    router.push('/pricing')
  }

  return (
    <View style={styles.page}>
      <View id={ANSWER_ID} role="status" tabIndex={-1}>
        <Text aria-level={1} role="heading" style={styles.title}>
          {title}
        </Text>
        <Text style={styles.line}>{line}</Text>
      </View>

      <View style={styles.buttons}>
        {canChoose && (
          <Button entrance="none" label={words.join} onPress={handleJoin} />
        )}
        {(canChoose || listMoment == 'on-the-list') && (
          <Button
            entrance="none"
            label={words.leave}
            variant="outline"
            onPress={handleLeave}
          />
        )}
        {(listMoment == 'old-link' || listMoment == 'left') && (
          <>
            <Button
              entrance="none"
              label={words.toNewsletter}
              onPress={openNewsletter}
            />
            <Button
              entrance="none"
              label={words.toPricing}
              variant="outline"
              onPress={openPricing}
            />
          </>
        )}
      </View>
    </View>
  )
}

function readConfirmCode() {
  const addressParts = new URLSearchParams(window.location.search)

  return addressParts.get('code') ?? ''
}

const styles = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: 720,
    minHeight: 420,
    justifyContent: 'center',
    gap: 28,
  },
  title: {
    color: design.foreground,
    fontSize: 44,
    fontWeight: '600',
    letterSpacing: -1.6,
    lineHeight: 50,
  },
  line: {
    maxWidth: 520,
    marginTop: 12,
    color: design.mutedForeground,
    fontSize: 18,
    lineHeight: 27,
  },
  buttons: {
    minHeight: 48,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
})
