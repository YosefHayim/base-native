import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { ScratchCard } from 'touchmade/scratch-card'

import copy from '@/copy/scratch-card.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function ScratchCardShowcase() {
  const [filledCardCount, setFilledCardCount] = useState(0)
  const [isRevealed, setIsRevealed] = useState(false)

  const giftNumber = filledCardCount % copy.showcaseGifts.length
  const gift = copy.showcaseGifts[giftNumber]

  function showGift() {
    setIsRevealed(true)
  }

  function fillAnotherCard() {
    setIsRevealed(false)
    setFilledCardCount(filledCardCount + 1)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.place}>{copy.showcasePlace}</Text>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <Stamps />

      <ScratchCard
        key={filledCardCount}
        label={copy.scratchLabel}
        onReveal={showGift}
        words={{ reveal: copy.revealLabel }}
        style={styles.card}
      >
        <Text style={styles.gift}>{gift?.name}</Text>
        <Text style={styles.until}>{gift?.until}</Text>
      </ScratchCard>

      <View style={styles.footer}>
        {isRevealed && (
          <Button
            entrance="none"
            label={copy.showcaseAgain}
            onPress={fillAnotherCard}
            size="sm"
            variant="ghost"
          />
        )}

        {isRevealed == false && (
          <Text style={styles.line}>{copy.showcaseCovered}</Text>
        )}
      </View>
    </ShowcaseSheet>
  )
}

function Stamps() {
  return (
    <View
      accessibilityLabel={copy.showcaseStampsLabel}
      accessibilityRole="image"
      accessible
      style={styles.stamps}
    >
      {STAMP_TURNS.map(function renderStamp(turn) {
        return <Stamp key={turn} turn={turn} />
      })}
    </View>
  )
}

interface StampProps {
  turn: number
}

function Stamp({ turn }: StampProps) {
  return (
    <Svg height={26} viewBox="0 0 26 26" width={26}>
      <Circle
        cx={13}
        cy={13}
        fill="none"
        r={12}
        stroke={design.border}
        strokeWidth={1}
      />
      <Path
        d="M7.5 9.5h9v4.2a4.5 4.5 0 0 1-9 0zM16.5 10.7h1.2a1.9 1.9 0 0 1 0 3.8h-1.3"
        fill="none"
        stroke={design.foreground}
        strokeLinejoin="round"
        strokeWidth={1.3}
        transform={`rotate(${turn} 13 13)`}
      />
    </Svg>
  )
}

// Stamped by hand, so none of them stands quite straight.
const STAMP_TURNS = [-8, 5, 12, -4, 9, -13, 3, -6]

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  place: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  stamps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  card: {
    minHeight: 184,
  },
  gift: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  until: {
    marginTop: 4,
    color: design.mutedForeground,
    fontSize: 15,
    textAlign: 'center',
  },
  footer: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -8,
  },
})
