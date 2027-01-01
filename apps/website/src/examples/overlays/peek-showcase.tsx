import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Peek } from 'touchmade/peek'

import copy from '@/copy/peek.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function PeekShowcase() {
  const [isBalanceShown, setIsBalanceShown] = useState(false)
  const [isNumberShown, setIsNumberShown] = useState(false)
  const [isCodeShown, setIsCodeShown] = useState(false)

  const isEverythingShown = isBalanceShown && isNumberShown && isCodeShown

  function changeEverything() {
    const isNowShown = isEverythingShown == false

    setIsBalanceShown(isNowShown)
    setIsNumberShown(isNowShown)
    setIsCodeShown(isNowShown)
  }

  function pickButtonLabel() {
    if (isEverythingShown) {
      return copy.showcaseHideAll
    }

    return copy.showcaseShowAll
  }

  return (
    <ShowcaseSheet>
      <View style={styles.account}>
        <Text style={styles.quietLine}>{copy.showcaseAccount}</Text>

        <Peek
          label={copy.showcaseBalanceLabel}
          onOpenChange={setIsBalanceShown}
          open={isBalanceShown}
          textStyle={styles.balance}
        >
          {copy.showcaseBalance}
        </Peek>
      </View>

      <View style={styles.card}>
        <CardLight />

        <View style={styles.cardRow}>
          <Text style={styles.bank}>{copy.showcaseBank}</Text>
          <ContactlessMark />
        </View>

        <Peek
          label={copy.showcaseNumberLabel}
          onOpenChange={setIsNumberShown}
          open={isNumberShown}
          style={styles.cardNumberPlace}
          textStyle={styles.cardNumber}
        >
          {copy.showcaseNumber}
        </Peek>

        <View style={styles.cardRow}>
          <View>
            <Text style={styles.cardLabel}>
              {`${copy.showcaseExpiryLabel} ${copy.showcaseExpiry}`}
            </Text>
            <Text style={styles.cardWords}>{copy.showcaseOwner}</Text>
          </View>

          <View>
            <Text style={styles.cardLabel}>{copy.showcaseCodeLabel}</Text>
            <Peek
              label={copy.showcaseCodeLabel}
              onOpenChange={setIsCodeShown}
              open={isCodeShown}
              textStyle={styles.cardWords}
            >
              {copy.showcaseCode}
            </Peek>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          entrance="none"
          label={pickButtonLabel()}
          onPress={changeEverything}
          variant="outline"
        />
        <Text style={styles.hint}>{copy.showcaseHint}</Text>
      </View>
    </ShowcaseSheet>
  )
}

function CardLight() {
  return (
    <View style={styles.cardLight}>
      <Svg height="100%" width="100%">
        <Defs>
          <RadialGradient cx="18%" cy="0%" id="peek-card-light" r="95%">
            <Stop
              offset="0"
              stopColor={design.primaryForeground}
              stopOpacity={0.2}
            />
            <Stop
              offset="1"
              stopColor={design.primaryForeground}
              stopOpacity={0}
            />
          </RadialGradient>
        </Defs>
        <Rect fill="url(#peek-card-light)" height="100%" width="100%" />
      </Svg>
    </View>
  )
}

function ContactlessMark() {
  return (
    <Svg height={18} viewBox="0 0 16 18" width={16}>
      <Path
        d="M2 6 Q4.5 9 2 12 M6 3.5 Q10.5 9 6 14.5 M10 1 Q16.5 9 10 17"
        fill="none"
        opacity={0.7}
        stroke={design.primaryForeground}
        strokeLinecap="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

// The size of a real bank card, width over height.
const CARD_SHAPE = 85.6 / 53.98

const styles = StyleSheet.create({
  account: {
    gap: 4,
    zIndex: 1,
  },
  quietLine: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  balance: {
    fontSize: 38,
    fontWeight: '600',
    letterSpacing: -1.2,
    lineHeight: 46,
  },
  card: {
    aspectRatio: CARD_SHAPE,
    // On the smallest phones the number takes two lines and the card grows.
    minHeight: 'auto',
    justifyContent: 'space-between',
    padding: 18,
    borderRadius: design.radiusExtraLarge,
    borderCurve: 'continuous',
    backgroundColor: design.primary,
    boxShadow: design.panelShadow,
  },
  cardLight: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    borderRadius: design.radiusExtraLarge,
    pointerEvents: 'none',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  bank: {
    color: design.primaryForeground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  cardNumberPlace: {
    marginTop: 12,
  },
  cardNumber: {
    color: design.primaryForeground,
    fontSize: 20,
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
    lineHeight: 28,
  },
  cardLabel: {
    color: design.primaryForeground,
    fontSize: 11,
    lineHeight: 16,
    opacity: 0.64,
  },
  cardWords: {
    color: design.primaryForeground,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  actions: {
    gap: 10,
  },
  hint: {
    color: design.mutedForeground,
    fontSize: 13,
    textAlign: 'center',
  },
})
