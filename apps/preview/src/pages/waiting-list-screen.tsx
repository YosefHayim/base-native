import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import words from '@/copy/waiting-list.json'
import {
  type ConfirmAnswer,
  type LeaveAnswer,
  waitingList,
} from '@/pricing/waiting-list/service'

type ListMoment = 'asking' | ConfirmAnswer | LeaveAnswer

// The links in our emails lead here. The first one puts somebody on the list,
// and the one at the end of the next email opens the same page to leave.
export function WaitingListScreen() {
  const router = useRouter()
  const [listMoment, setListMoment] = useState<ListMoment>('asking')
  const [hasLeaveFailed, setHasLeaveFailed] = useState(false)

  const { title, line } = words.answers[listMoment]

  useEffect(function confirmOnArrival() {
    const arrivalTimer = setTimeout(async function confirm() {
      const answer = await waitingList.confirm(readConfirmCode())

      setListMoment(answer)
    }, 0)

    return function stopConfirming() {
      clearTimeout(arrivalTimer)
    }
  }, [])

  async function handleTryAgain() {
    setListMoment('asking')

    const answer = await waitingList.confirm(readConfirmCode())

    setListMoment(answer)
  }

  async function handleLeave() {
    const answer = await waitingList.leave(readConfirmCode())

    if (answer == 'failed') {
      setHasLeaveFailed(true)

      return
    }

    setListMoment(answer)
  }

  function openPricing() {
    router.push('/pricing')
  }

  return (
    <View style={looks.page}>
      <View role="status">
        <Text aria-level={1} role="heading" style={looks.title}>
          {title}
        </Text>
        <Text style={looks.line}>{line}</Text>
      </View>

      <View style={looks.buttons}>
        {listMoment == 'failed' && (
          <Button
            entrance="none"
            label={words.tryAgain}
            onPress={handleTryAgain}
          />
        )}
        {listMoment != 'failed' && listMoment != 'asking' && (
          <Button
            entrance="none"
            label={words.backToPricing}
            onPress={openPricing}
          />
        )}
        {listMoment == 'on-the-list' && (
          <Button
            entrance="none"
            label={words.leave}
            variant="outline"
            onPress={handleLeave}
          />
        )}
      </View>

      {hasLeaveFailed && listMoment == 'on-the-list' && (
        <Text accessibilityRole="alert" style={looks.problem}>
          {words.leaveFailed}
        </Text>
      )}
    </View>
  )
}

function readConfirmCode() {
  const addressParts = new URLSearchParams(window.location.search)

  return addressParts.get('code') ?? ''
}

const looks = StyleSheet.create({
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
  problem: {
    color: design.destructive,
    fontSize: 15,
    lineHeight: 22,
  },
})
