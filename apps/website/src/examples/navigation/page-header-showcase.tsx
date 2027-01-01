import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { PageHeader } from 'touchmade/page-header'

import copy from '@/copy/page-header.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestTablet } from '@/docs/window/window-widths'

import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

export function PageHeaderShowcase() {
  const [hasJoined, setHasJoined] = useState(false)

  function changeJoined() {
    setHasJoined(hasJoined == false)
  }

  return (
    <ShowcaseSheet>
      <WindowBox
        id="page-header-phone"
        style={styles.phone}
        windowLooks={phoneLooks}
      >
        <PageHeader
          crumbs={copy.crumbs}
          description={pickLine(hasJoined)}
          entrance="none"
          onPrimaryPress={changeJoined}
          picture={
            <View
              accessibilityLabel={copy.pictureLabel}
              accessibilityRole="image"
              style={styles.picture}
            >
              <MadeiraPicture place="waterfall" />
            </View>
          }
          primaryLabel={pickAction(hasJoined)}
          secondaryLabel={copy.share}
          title={copy.showcaseTitle}
        >
          <WalkDay />
        </PageHeader>
      </WindowBox>
    </ShowcaseSheet>
  )
}

function pickLine(hasJoined: boolean) {
  if (hasJoined) {
    return copy.showcaseJoinedLine
  }

  return copy.showcaseOpenLine
}

function pickAction(hasJoined: boolean) {
  if (hasJoined) {
    return copy.leave
  }

  return copy.join
}

function WalkDay() {
  return (
    <View style={styles.page}>
      <View>
        <Text style={styles.partTitle}>{copy.planTitle}</Text>
        {copy.plan.map(function showStop({ time, words }) {
          return (
            <View key={time} style={styles.stop}>
              <Text style={styles.time}>{time}</Text>
              <Text style={styles.words}>{words}</Text>
            </View>
          )
        })}
      </View>

      <View>
        <Text style={styles.partTitle}>{copy.bringTitle}</Text>
        {copy.bring.map(function showThing(thing) {
          return (
            <View key={thing} style={styles.stop}>
              <Text style={styles.words}>{thing}</Text>
            </View>
          )
        })}
      </View>

      <View style={styles.guide}>
        <Text style={styles.partTitle}>{copy.guideTitle}</Text>
        <Text style={styles.words}>{copy.guideWords}</Text>
      </View>
    </View>
  )
}

// The sheet around it is narrower on a phone.
const phoneLooks: WindowLook[] = [
  { below: narrowestTablet, look: { marginInline: -18 } },
]

const styles = StyleSheet.create({
  phone: {
    height: 560,
    overflow: 'hidden',
    marginVertical: -24,
    marginInline: -24,
    borderRadius: 23,
    borderCurve: 'continuous',
  },
  picture: {
    flex: 1,
  },
  page: {
    gap: 28,
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 48,
  },
  partTitle: {
    paddingBottom: 8,
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  stop: {
    flexDirection: 'row',
    gap: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  time: {
    minWidth: 44,
    color: design.mutedForeground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    lineHeight: 21,
  },
  words: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
    lineHeight: 21,
  },
  guide: {
    paddingBottom: 60,
  },
})
