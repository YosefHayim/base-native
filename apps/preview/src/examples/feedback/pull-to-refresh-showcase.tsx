import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { PullToRefresh } from 'touchmade/pull-to-refresh'

import copy from '@/copy/pull-to-refresh.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

const REFRESH_MILLISECONDS = 900

const CUES = {
  pullingCue: copy.pullingCue,
  readyCue: copy.readyCue,
  refreshingCue: copy.refreshingCue,
  doneCue: copy.doneCue,
}

interface Delivery {
  name: string
  status: string
}

export function PullToRefreshShowcase() {
  const [isRefreshed, setIsRefreshed] = useState(false)

  function refreshDeliveries() {
    return new Promise<void>(function waitForCourier(resolve) {
      setTimeout(function showNewStatus() {
        setIsRefreshed(toggleRefreshed)
        resolve()
      }, REFRESH_MILLISECONDS)
    })
  }

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseHint}</Text>
      </View>

      <PullToRefresh cues={CUES} entrance="none" onRefresh={refreshDeliveries}>
        {readDeliveries(isRefreshed).map(showDelivery)}
      </PullToRefresh>
    </ShowcaseSheet>
  )
}

function toggleRefreshed(isRefreshed: boolean) {
  return isRefreshed == false
}

function readDeliveries(isRefreshed: boolean): readonly Delivery[] {
  if (isRefreshed) {
    return copy.showcaseLaterDeliveries
  }

  return copy.showcaseDeliveries
}

function showDelivery(delivery: Delivery, position: number) {
  return (
    <View key={delivery.name} style={readDeliveryLook(position)}>
      <Text style={styles.label}>{delivery.name}</Text>
      <Text style={styles.line}>{delivery.status}</Text>
    </View>
  )
}

function readDeliveryLook(position: number) {
  // The frame already draws the line above the first delivery.
  if (position == 0) {
    return styles.delivery
  }

  return [styles.delivery, styles.divided]
}

const styles = StyleSheet.create({
  words: {
    gap: 2,
  },
  delivery: {
    gap: 2,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  divided: {
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
