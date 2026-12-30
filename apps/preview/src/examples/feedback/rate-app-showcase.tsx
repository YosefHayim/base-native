import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  RateApp,
  type RatingHistory,
  startRatingHistory,
  useRatingMoment,
  usualRatingRules,
} from 'touchmade/rate-app'

import copy from '@/copy/rate-app.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

// Somebody who has had the app for a while.
const firstOpened = new Date('2026-06-01T09:00:00Z')

export function RateAppShowcase() {
  const [history, setHistory] = useState(function openTheApp() {
    return startRatingHistory(firstOpened)
  })
  const [openedNote, setOpenedNote] = useState('')

  const { countGoodMoment } = useRatingMoment({
    history,
    appVersion: '2.4.0',
    onHistoryChange: setHistory,
    onAsk: leaveItToTheStore,
  })

  return (
    <ShowcaseSheet>
      <View style={styles.round}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text aria-live="polite" style={styles.note}>
          {describeMoment(history)}
        </Text>
        <Button
          entrance="none"
          label={copy.showcaseDeliver}
          onPress={countGoodMoment}
        />
        {history.lastAskedAt != null && (
          <Button
            entrance="none"
            label={copy.showcaseRestart}
            size="sm"
            variant="ghost"
            onPress={function startAgain() {
              setHistory(startRatingHistory(firstOpened))
            }}
          />
        )}
      </View>

      <RateApp
        appName={copy.appName}
        entrance="none"
        store="apple-app-store"
        onOpenStore={function showStore() {
          setOpenedNote(copy.storeOpened)
        }}
        onWriteToUs={function showMessage() {
          setOpenedNote(copy.messageOpened)
        }}
      />

      {openedNote != '' && (
        <Text aria-live="polite" style={styles.note}>
          {openedNote}
        </Text>
      )}
    </ShowcaseSheet>
  )
}

// A web page has no store to ask. In an app this is requestReview().
function leaveItToTheStore() {}

function describeMoment(history: RatingHistory) {
  const { goodMomentsBeforeAsk } = usualRatingRules
  const deliveriesLeft = goodMomentsBeforeAsk - history.goodMoments

  if (history.lastAskedAt != null) {
    return copy.showcaseAsked
  }

  if (deliveriesLeft <= 0) {
    return copy.showcaseReady
  }

  return `${copy.showcaseWaiting} ${deliveriesLeft}`
}

const styles = StyleSheet.create({
  round: {
    gap: 12,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
