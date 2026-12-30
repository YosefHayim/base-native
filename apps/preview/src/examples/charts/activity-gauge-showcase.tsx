import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { ActivityGauge } from 'touchmade/activity-gauge'
import { Button } from 'touchmade/button'

import copy from '@/copy/activity-gauge.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const PAGE_GOAL = 40
const MINUTE_GOAL = 45

export function ActivityGaugeShowcase() {
  const [pages, setPages] = useState(20)

  const minutes = readMinutes(pages)

  const rings = [
    { label: copy.showcasePages, amount: pages, maximum: PAGE_GOAL },
    { label: copy.showcaseMinutes, amount: minutes, maximum: MINUTE_GOAL },
  ]

  function logPages() {
    setPages(pages + 10)
  }

  function undoPages() {
    setPages(Math.max(pages - 10, 0))
  }

  return (
    <ShowcaseSheet>
      <View style={styles.centered}>
        <ActivityGauge
          entrance="none"
          rings={rings}
          size="sm"
          description={copy.showcaseSubtitle}
          title={String(pages)}
        />
      </View>

      <View style={styles.actions}>
        <Button
          entrance="none"
          disabled={pages >= PAGE_GOAL}
          label={copy.showcaseRead}
          onPress={logPages}
        />
        <Button
          entrance="none"
          disabled={pages == 0}
          label={copy.showcaseUndo}
          onPress={undoPages}
          variant="secondary"
        />
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
})

function readMinutes(pages: number): number {
  const minutesPerPage = 1.2

  return Math.round(pages * minutesPerPage)
}
