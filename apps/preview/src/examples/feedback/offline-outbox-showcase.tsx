import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { OfflineOutbox, type OutboxItem } from 'touchmade/offline-outbox'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/offline-outbox.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const SEND_MILLISECONDS = 1100
const FAILS_FIRST_TIME = 'photo'

function writeVisits(): OutboxItem[] {
  return copy.showcaseVisits.map(function toWaiting(visit) {
    return { ...visit, state: 'waiting' }
  })
}

export function OfflineOutboxShowcase() {
  const [isOnline, setIsOnline] = useState(false)
  const [visits, setVisits] = useState(writeVisits)
  const [hasFailedOnce, setHasFailedOnce] = useState(false)

  const nextVisit = visits.find(function isStillToSend(visit) {
    return visit.state == 'waiting'
  })

  let shownVisits = visits

  if (isOnline && nextVisit != null) {
    shownVisits = changeState(visits, nextVisit.id, 'sending')
  }

  // Stands in for the app's own sender: one change at a time.
  useEffect(
    function sendNextVisit() {
      if (isOnline == false || nextVisit == null) {
        return
      }

      const sending = setTimeout(function finishSending() {
        if (nextVisit.id == FAILS_FIRST_TIME && hasFailedOnce == false) {
          setHasFailedOnce(true)
          setVisits(changeState(visits, nextVisit.id, 'failed'))
          return
        }

        setVisits(changeState(visits, nextVisit.id, 'sent'))
      }, SEND_MILLISECONDS)

      return function stopSending() {
        clearTimeout(sending)
      }
    },
    [isOnline, visits, nextVisit, hasFailedOnce],
  )

  function retryVisit(id: string) {
    setVisits(changeState(visits, id, 'waiting'))
  }

  function removeVisit(id: string) {
    const keptVisits = visits.filter(function isAnother(visit) {
      return visit.id != id
    })

    setVisits(keptVisits)
  }

  function startAgain() {
    setIsOnline(false)
    setHasFailedOnce(false)
    setVisits(writeVisits())
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <View style={looks.words}>
          <Text style={looks.title}>{copy.showcaseTitle}</Text>
          <Text style={looks.place}>{copy.showcasePlace}</Text>
        </View>
        <Pressable
          accessibilityLabel={copy.showcaseConnection}
          accessibilityRole="switch"
          accessibilityState={{ checked: isOnline }}
          aria-checked={isOnline}
          onPress={function toggleConnection() {
            setIsOnline(isOnline == false)
          }}
          style={looks.connection}
        >
          <Text style={looks.place}>{copy.showcaseConnection}</Text>

          {/* The whole row is the switch, so this one is only a picture. */}
          <View aria-hidden inert pointerEvents="none">
            <Switch
              checked={isOnline}
              entrance="none"
              onCheckedChange={setIsOnline}
            />
          </View>
        </Pressable>
      </View>

      <CrossFade name={String(visits.length)}>
        <OfflineOutbox
          items={shownVisits}
          onRemove={removeVisit}
          onRetry={retryVisit}
          online={isOnline}
        />
      </CrossFade>

      <Button
        entrance="none"
        label={copy.showcaseRestart}
        onPress={startAgain}
        size="sm"
        variant="ghost"
      />
    </ShowcaseSheet>
  )
}

function changeState(
  visits: OutboxItem[],
  id: string,
  state: OutboxItem['state'],
) {
  return visits.map(function withNewState(visit) {
    if (visit.id == id) {
      return { ...visit, state }
    }

    return visit
  })
}

const looks = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  place: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  connection: {
    alignItems: 'flex-end',
    gap: 6,
  },
})
