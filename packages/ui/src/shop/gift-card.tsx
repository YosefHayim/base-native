import { type ComponentRef, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { CopyButton } from '../buttons/copy-button'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { ScratchCard } from '../play/scratch-card'
import { Text } from '../words-and-labels/text'
import { GiftCardRibbon, useGiftCardOpenness } from './gift-card-ribbon'
import {
  canPay,
  type GiftCardState,
  readGiftCard,
  writeCodeInGroups,
} from './gift-card-rules'
import { writeMoney } from './money-text'
import { useToday } from './use-today'
import { writeDay } from './valid-days'

export interface GiftCardWords {
  giftCard: string
  open: string
  // On the foil over the code.
  scratchForCode: string
  showCode: string
  empty: string
  forName: (name: string) => string
  fromName: (name: string) => string
  leftOf: (amount: string) => string
  until: (day: string) => string
  ended: (day: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    giftCard: GiftCardWords
  }
}

interface GiftCardProps {
  // The cents it was bought for.
  amount: number
  currency: string
  // The cents that are left. Without it nothing was spent.
  balance?: number
  validUntil?: Date
  to?: string
  from?: string
  message?: string
  // Lies under foil. Without it, such as while somebody gives it, there is none.
  code?: string
  onCodeShow?: () => void
  // Closed it is tied with a ribbon, and the amount is still a surprise.
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  // The device decides without it.
  today?: Date
  locale?: string
  words?: SomeWords<GiftCardWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function GiftCard({
  amount,
  currency,
  balance,
  validUntil,
  to,
  from,
  message,
  code,
  onCodeShow,
  open,
  defaultOpen = true,
  onOpenChange,
  today,
  locale: passedLocale,
  words: passedWords,
  style,
  entrance,
}: GiftCardProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const locale = useLocale(passedLocale)
  const words = useWords('giftCard', englishWords, passedWords)
  const shownDay = useToday(today)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const openness = useGiftCardOpenness(isOpen)
  const amountPlace = useRef<ComponentRef<typeof View>>(null)
  const hasPressedOpen = useRef(false)
  const [spokenWords, setSpokenWords] = useState('')

  const giftCard = readGiftCard({ amount, balance, validUntil }, shownDay)
  const isPaying = canPay(giftCard)
  const shownAmount = writeAmount(giftCard.left)
  const statusLine = describeStatus(giftCard)
  const wasUsed = giftCard.left < amount
  const hasCode = code != null && isPaying
  const hasLetter = to != null || from != null || message != null
  const hasInside = isOpen && (hasCode || hasLetter)

  function writeAmount(cents: number) {
    return writeMoney({ cents, currency, locale })
  }

  function describeStatus({ status }: GiftCardState): string {
    if (status == 'empty') {
      return words.empty
    }

    if (status == 'ended' && validUntil != null) {
      return words.ended(writeDay(validUntil, locale))
    }

    if (status == 'partlyUsed') {
      return words.leftOf(writeAmount(amount))
    }

    return ' '
  }

  function openCard() {
    hasPressedOpen.current = true
    vibrate('success')
    setSpokenWords(`${words.giftCard}, ${shownAmount}`)
    changeOpen(true)
  }

  // The button goes away with the ribbon, so the keyboard and the screen reader
  // move on to the amount.
  useEffect(
    function moveFocusToAmount() {
      if (isOpen && hasPressedOpen.current) {
        amountPlace.current?.focus()
      }

      hasPressedOpen.current = false
    },
    [isOpen],
  )

  function pickOpenLook({ pressed }: PressableStateCallbackType) {
    return [styles.open, pressed && styles.openPressed]
  }

  const amountLook = {
    opacity: openness.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0, 0, 1],
    }),
  }
  const wrappingLook = {
    opacity: openness.interpolate({
      inputRange: [0, 0.3, 1],
      outputRange: [1, 0, 0],
    }),
  }
  let insideName = 'nothing'

  if (hasInside) {
    insideName = 'inside'
  }

  return (
    <Entrance preset={entrance} style={[styles.card, style]}>
      <View style={styles.face}>
        <Animated.View
          aria-hidden={isOpen == false}
          inert={isOpen == false}
          style={[styles.faceWords, amountLook]}
        >
          <View style={styles.topLine}>
            <Icon
              color="primaryForeground"
              height={18}
              name="gift"
              width={18}
            />
            <Text style={styles.kind}>{words.giftCard}</Text>
            {validUntil != null && giftCard.status != 'ended' && (
              <Text style={styles.until}>
                {words.until(writeDay(validUntil, locale))}
              </Text>
            )}
          </View>

          <View ref={amountPlace} style={styles.amounts} tabIndex={-1}>
            <Text
              style={[
                styles.amount,
                { fontSize: pickAmountSize(shownAmount) },
                isPaying == false && styles.faded,
              ]}
            >
              {shownAmount}
            </Text>
            <Text style={styles.status}>{statusLine}</Text>

            {wasUsed && (
              <View aria-hidden style={styles.track}>
                <View style={styles.whole} />
                <View
                  style={[
                    styles.left,
                    { width: `${giftCard.shareLeft * 100}%` },
                  ]}
                />
              </View>
            )}
          </View>
        </Animated.View>

        <GiftCardRibbon openness={openness} />

        <Animated.View
          aria-hidden={isOpen}
          inert={isOpen}
          pointerEvents={pickTouches(isOpen)}
          style={[styles.wrapping, wrappingLook]}
        >
          <View style={styles.names}>
            {to != null && (
              <Text numberOfLines={2} style={styles.forName}>
                {words.forName(to)}
              </Text>
            )}
            {from != null && (
              <Text numberOfLines={1} style={styles.status}>
                {words.fromName(from)}
              </Text>
            )}
          </View>

          <Pressable
            accessibilityLabel={words.open}
            accessibilityRole="button"
            style={pickOpenLook}
            onPress={openCard}
          >
            <Icon color="primary" height={16} name="gift" width={16} />
            <Text style={styles.openLabel}>{words.open}</Text>
          </Pressable>
        </Animated.View>
      </View>

      <CrossFade milliseconds={INSIDE_MILLISECONDS} name={insideName}>
        {hasInside && (
          <View style={styles.inside}>
            {hasLetter && (
              <View style={styles.letter}>
                {to != null && (
                  <Text style={styles.letterName}>{words.forName(to)}</Text>
                )}
                {message != null && (
                  <Text style={styles.message}>{message}</Text>
                )}
                {from != null && (
                  <Text style={styles.letterFrom}>{words.fromName(from)}</Text>
                )}
              </View>
            )}

            {code != null && isPaying && (
              <ScratchCard
                key={code}
                label={words.scratchForCode}
                words={{ reveal: words.showCode }}
                style={styles.foil}
                {...(onCodeShow != null && { onReveal: onCodeShow })}
              >
                <View style={styles.codeRow}>
                  <Text selectable style={styles.code}>
                    {writeCodeInGroups(code)}
                  </Text>
                  <CopyButton entrance="none" text={code.trim()} />
                </View>
              </ScratchCard>
            )}
          </View>
        )}
      </CrossFade>

      <Announcement words={spokenWords} />
    </Entrance>
  )
}

const englishWords = {
  giftCard: 'Gift card',
  open: 'Open',
  scratchForCode: 'Scratch here',
  showCode: 'Show code',
  empty: 'Nothing left',
  forName(name: string) {
    return `For ${name}`
  },
  fromName(name: string) {
    return `From ${name}`
  },
  leftOf(amount: string) {
    return `left of ${amount}`
  },
  until(day: string) {
    return `Until ${day}`
  },
  ended(day: string) {
    return `Ended ${day}`
  },
}

function pickTouches(isOpen: boolean): 'none' | 'auto' {
  if (isOpen) {
    return 'none'
  }

  return 'auto'
}

// Long amounts get smaller letters, so that no digit is ever cut off.
function pickAmountSize(shownAmount: string): number {
  if (shownAmount.length <= 10) {
    return 40
  }

  if (shownAmount.length <= 14) {
    return 30
  }

  return 20
}

const INSIDE_MILLISECONDS = 420
const FACE_HEIGHT = 192

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      alignSelf: 'stretch',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    face: {
      minHeight: FACE_HEIGHT,
      overflow: 'hidden',
      backgroundColor: design.primary,
    },
    faceWords: {
      flexGrow: 1,
      justifyContent: 'space-between',
      gap: 24,
      padding: 20,
    },
    topLine: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 8,
    },
    kind: {
      flexGrow: 1,
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: 20,
    },
    until: {
      color: design.primaryForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
      opacity: 0.75,
    },
    amounts: {
      outlineWidth: 0,
    },
    faded: {
      opacity: 0.6,
    },
    amount: {
      color: design.primaryForeground,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -1,
      lineHeight: 48,
    },
    status: {
      color: design.primaryForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
      opacity: 0.8,
    },
    track: {
      height: 4,
      marginTop: 10,
    },
    whole: {
      ...StyleSheet.absoluteFill,
      borderRadius: 2,
      backgroundColor: design.primaryForeground,
      opacity: 0.25,
    },
    left: {
      height: 4,
      borderRadius: 2,
      backgroundColor: design.primaryForeground,
    },
    wrapping: {
      ...StyleSheet.absoluteFill,
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: 12,
      paddingStart: 104,
      paddingEnd: 20,
      paddingBottom: 20,
    },
    names: {
      flex: 1,
      minHeight: 44,
      justifyContent: 'center',
    },
    forName: {
      color: design.primaryForeground,
      fontSize: design.bodySize,
      fontWeight: '600',
      lineHeight: 22,
    },
    open: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 16,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.primaryForeground,
      ...drawInsideRing(design.radiusLarge),
      outlineColor: design.primary,
    },
    openPressed: {
      opacity: 0.85,
    },
    openLabel: {
      color: design.primary,
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: 20,
    },
    inside: {
      gap: 16,
      padding: 20,
    },
    letter: {
      gap: 6,
    },
    letterName: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      lineHeight: 22,
    },
    message: {
      color: design.foreground,
      fontSize: design.bodySize,
      lineHeight: 24,
    },
    letterFrom: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    foil: {
      minHeight: 116,
    },
    codeRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    code: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: 1,
      lineHeight: 26,
      writingDirection: 'ltr',
    },
  })

  return styles
}

prepareStyles(createStyles)
