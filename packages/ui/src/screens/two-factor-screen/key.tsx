import { Platform, StyleSheet, View, type ViewStyle } from 'react-native'
import { CopyButton } from '../../buttons/copy-button/copy-button'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { type CopyForApp, canCopyText } from '../../device/copy-text'
import { Skeleton } from '../../feedback/skeleton/skeleton'
import { QrCode } from '../../media/qr-code'
import { Text } from '../../words-and-labels/text/text'
import { splitKey } from '../two-factor-rules'
import type { TwoFactorWords } from './words'

// A key and a code are read from the left in every language. A phone reads this
// from the style, a browser from dir.
function pickPhoneDirection(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}

const PHONE_DIRECTION = pickPhoneDirection()

interface KeySquareProps {
  // The address of the key, or null while the app makes it.
  address: string | null
  words: TwoFactorWords
}

export function KeySquare({ address, words }: KeySquareProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.square}>
      {address == null && <Skeleton entrance="none" style={styles.noSquare} />}

      {address != null && (
        <View
          accessibilityLabel={words.qrCode}
          accessibilityRole="image"
          accessible={true}
        >
          <QrCode entrance="fade" size="xl" text={address} />
        </View>
      )}

      <Text style={styles.scan}>{words.scan}</Text>
    </View>
  )
}

interface KeyPlateProps {
  label: string
  keyText: string | null
  words: TwoFactorWords
  onCopy: CopyForApp | undefined
}

// The key in groups of four, because somebody may have to type it.
export function KeyPlate({ label, keyText, words, onCopy }: KeyPlateProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.key}>
      <Text style={styles.label}>{label}</Text>

      {keyText == null && (
        <View aria-label={words.loadingKey} role="status">
          <Skeleton entrance="none" style={styles.noKey} />
        </View>
      )}

      {keyText != null && (
        <View style={styles.plate}>
          <View
            accessibilityLabel={spell(keyText)}
            accessible={true}
            dir="ltr"
            style={[styles.pieces, PHONE_DIRECTION]}
          >
            {[...splitKey(keyText).entries()].map(function showPiece([
              place,
              piece,
            ]) {
              return (
                <Text key={place} selectable={true} style={styles.piece}>
                  {piece}
                </Text>
              )
            })}
          </View>
          {canCopyText(onCopy) && (
            <CopyButton
              words={{ copied: words.copied }}
              entrance="none"
              label={words.copy}
              size="lg"
              text={keyText}
              variant="icon"
              {...(onCopy != null && { onCopy })}
            />
          )}
        </View>
      )}
    </View>
  )
}

interface RecoveryCodesProps {
  codes: readonly string[]
  label: string
}

export function RecoveryCodes({ codes, label }: RecoveryCodesProps) {
  const styles = useStyles(createStyles)

  return (
    <View
      aria-label={label}
      dir="ltr"
      role="list"
      style={[styles.codes, PHONE_DIRECTION]}
    >
      {codes.map(function showCode(code) {
        return (
          <View key={code} role="listitem" style={styles.code}>
            <Text selectable={true} style={styles.codeText}>
              {code}
            </Text>
          </View>
        )
      })}
    </View>
  )
}

// A screen reader would try to say the key as one word.
function spell(keyText: string) {
  return keyText.split('').join(' ')
}

const CODE_FONT_FAMILY = 'monospace'
const SQUARE_SIDE = 192

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    square: {
      alignItems: 'center',
      gap: 14,
    },
    noSquare: {
      width: SQUARE_SIDE,
      height: SQUARE_SIDE,
      borderRadius: design.radiusMedium,
    },
    scan: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
    key: {
      gap: 8,
    },
    label: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    noKey: {
      width: '100%',
      height: 76,
      borderRadius: design.radiusLarge,
    },
    plate: {
      minHeight: 76,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 12,
      paddingStart: 16,
      paddingEnd: 10,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.accent,
    },
    pieces: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 14,
      rowGap: 2,
    },
    piece: {
      color: design.foreground,
      fontFamily: CODE_FONT_FAMILY,
      fontSize: 17,
      fontWeight: '600',
      letterSpacing: 0.6,
      lineHeight: 25,
    },
    codes: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingVertical: 10,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.accent,
    },
    code: {
      width: '50%',
      minHeight: 38,
      alignItems: 'center',
      justifyContent: 'center',
    },
    codeText: {
      color: design.foreground,
      fontFamily: CODE_FONT_FAMILY,
      fontSize: 16,
      fontWeight: '600',
      letterSpacing: 0.4,
      lineHeight: 22,
    },
  })

  return styles
}

prepareStyles(createStyles)
