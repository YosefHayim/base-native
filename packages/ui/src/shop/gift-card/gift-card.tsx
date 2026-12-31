import { StyleSheet, View } from 'react-native'

import { CopyButton } from '../../buttons/copy-button/copy-button'
import { drawInsideRing } from '../../design/inside-ring'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Announcement } from '../../device/announcement'
import { GiftIcon } from '../../icons/single/gift-glyph'
import { CrossFade } from '../../motion/cross-fade'
import { Entrance } from '../../motion/entrance/entrance'
import { ScratchCard } from '../../play/scratch-card/scratch-card'
import { Text } from '../../words-and-labels/text/text'
import {
  GiftCardFace,
  GiftCardOpenButton,
  type GiftCardProps,
  GiftCardWrapping,
  useGiftCard,
} from './parts'
import { GiftCardRibbon } from './ribbon'
import { writeCodeInGroups } from './rules'

export type { GiftCardWords } from './parts'

export function GiftCard(settings: GiftCardProps) {
  const { to, from, message, code, onCodeShow } = settings
  const styles = useStyles(createStyles)
  const card = useGiftCard(settings)
  const { words } = card
  let insideName = 'nothing'

  if (card.hasInside) {
    insideName = 'inside'
  }

  return (
    <Entrance preset={settings.entrance} style={[styles.card, settings.style]}>
      <View style={styles.face}>
        <GiftCardFace
          isOpen={card.isOpen}
          openness={card.openness}
          style={styles.faceWords}
        >
          <View style={styles.topLine}>
            <GiftIcon color="primaryForeground" height={18} width={18} />
            <Text style={styles.kind}>{words.giftCard}</Text>
            {card.untilLine != null && (
              <Text style={styles.until}>{card.untilLine}</Text>
            )}
          </View>

          <View {...card.amountFocus} style={styles.amounts}>
            <Text
              style={[
                styles.amount,
                { fontSize: card.amountSize },
                card.isPaying == false && styles.faded,
              ]}
            >
              {card.shownAmount}
            </Text>
            <Text style={styles.status}>{card.statusLine}</Text>

            {card.wasUsed && (
              <View aria-hidden style={styles.track}>
                <View style={styles.whole} />
                <View
                  style={[styles.left, { width: `${card.shareLeft * 100}%` }]}
                />
              </View>
            )}
          </View>
        </GiftCardFace>

        <GiftCardRibbon openness={card.openness} />

        <GiftCardWrapping
          isOpen={card.isOpen}
          openness={card.openness}
          style={styles.wrapping}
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

          <GiftCardOpenButton
            label={words.open}
            pressedStyle={styles.openPressed}
            style={styles.open}
            onPress={card.openCard}
          >
            <GiftIcon color="primary" height={16} width={16} />
            <Text style={styles.openLabel}>{words.open}</Text>
          </GiftCardOpenButton>
        </GiftCardWrapping>
      </View>

      <CrossFade milliseconds={INSIDE_MILLISECONDS} name={insideName}>
        {card.hasInside && (
          <View style={styles.inside}>
            {card.hasLetter && (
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

            {code != null && card.isPaying && (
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

      <Announcement words={card.spokenWords} />
    </Entrance>
  )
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
