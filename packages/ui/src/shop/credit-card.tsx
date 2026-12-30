import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

interface CreditCardProps {
  company: string
  holder: string
  lastDigits: string
  expiry: string
  width?: number
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function CreditCard({
  company,
  holder,
  lastDigits,
  expiry,
  width,
  style,
  entrance,
}: CreditCardProps) {
  const styles = useStyles(createStyles)
  const defaultCardWidth = 280
  // The ISO ID-1 size of a bank card, height over width.
  const cardHeightRatio = 53.98 / 85.6
  const drawnWidth = width ?? defaultCardWidth
  const drawnHeight = drawnWidth * cardHeightRatio
  const cardSize = { width: drawnWidth, height: drawnHeight }
  const cardStyle = [styles.card, cardSize]

  return (
    <Entrance preset={entrance} style={[cardSize, style]}>
      <View style={cardStyle}>
        <View style={styles.largeGlow} />
        <View style={styles.smallGlow} />

        <View style={styles.header}>
          <Text numberOfLines={1} style={styles.company}>
            {company}
          </Text>
          <ContactlessMark />
        </View>

        <CardChip />

        <View style={styles.footer}>
          <Text numberOfLines={1} style={styles.digits}>
            {lastDigits}
          </Text>

          <View style={styles.ownerRow}>
            <Text numberOfLines={1} style={styles.holder}>
              {holder}
            </Text>
            <Text style={styles.expiry}>{expiry}</Text>
          </View>
        </View>
      </View>
    </Entrance>
  )
}

function ContactlessMark() {
  const design = useDesign()

  return (
    <Svg height={18} viewBox="0 0 16 18" width={16}>
      <Path
        d="M2 6 Q4.5 9 2 12 M6 3.5 Q10.5 9 6 14.5 M10 1 Q16.5 9 10 17"
        fill="none"
        stroke={design.background}
        strokeLinecap="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

function CardChip() {
  const design = useDesign()

  return (
    <Svg height={28} viewBox="0 0 38 28" width={38}>
      <Rect fill={design.switchTrack} height={28} rx={6} width={38} />
      <Path
        d="M0 9.5 H12 M0 18.5 H12 M26 9.5 H38 M26 18.5 H38 M12 0 V28 M26 0 V28 M12 14 H26"
        fill="none"
        stroke={design.mutedForeground}
        strokeWidth={1}
      />
    </Svg>
  )
}

const SOFT_INK_OPACITY = 0.72
const GLOW_OPACITY = 0.07
const LARGE_GLOW_SIZE = 240
const SMALL_GLOW_SIZE = 160

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      overflow: 'hidden',
      justifyContent: 'space-between',
      padding: 20,
      maxWidth: '100%',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.foreground,
    },
    largeGlow: {
      position: 'absolute',
      top: -130,
      end: -60,
      width: LARGE_GLOW_SIZE,
      height: LARGE_GLOW_SIZE,
      borderRadius: LARGE_GLOW_SIZE / 2,
      backgroundColor: design.background,
      opacity: GLOW_OPACITY,
    },
    smallGlow: {
      position: 'absolute',
      bottom: -110,
      end: 30,
      width: SMALL_GLOW_SIZE,
      height: SMALL_GLOW_SIZE,
      borderRadius: SMALL_GLOW_SIZE / 2,
      backgroundColor: design.background,
      opacity: GLOW_OPACITY,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.actionGap,
    },
    company: {
      flexShrink: 1,
      color: design.background,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    footer: {
      gap: 10,
    },
    digits: {
      color: design.background,
      fontSize: 17,
      fontVariant: ['tabular-nums'],
      letterSpacing: 1.5,
    },
    ownerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.dialogGap,
    },
    holder: {
      flexShrink: 1,
      color: design.background,
      fontSize: 12,
      letterSpacing: 1,
      opacity: SOFT_INK_OPACITY,
      textTransform: 'uppercase',
    },
    expiry: {
      color: design.background,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      letterSpacing: 1,
      opacity: SOFT_INK_OPACITY,
    },
  })

  return styles
}

prepareStyles(createStyles)
