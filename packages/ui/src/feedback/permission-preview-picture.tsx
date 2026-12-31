import { useEffect } from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import type { Design } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text/text'
import {
  AREA_RADIUS,
  PERSON_DOT_RADIUS,
  placeArea,
} from './permission-preview/area'

export type LocationPrecision = 'approximate' | 'exact'

export interface PreviewContact {
  id: string
  name: string
  // Why the app uses this person. A contact without it stays hidden.
  use?: string
}

export interface PreviewMessage {
  id: string
  time: string
  title: string
  text: string
}

interface LocationPictureProps {
  precision: LocationPrecision
  caption: string
  style?: StyleProp<ViewStyle>
}

const STREETS =
  'M-10 46 L150 34 L330 58 M-10 118 L96 108 L188 128 L330 112 ' +
  'M62 -10 L76 90 L58 190 M214 -10 L198 76 L232 190 M-10 172 L330 154'
const SMALL_STREETS =
  'M20 -10 L30 190 M128 -10 L136 190 M272 -10 L262 190 ' +
  'M-10 12 L330 20 M-10 80 L330 90 M-10 146 L330 136'
const RIVER = 'M-10 150 C60 120 90 168 150 160 S260 92 330 78'
const PARK = 'M222 100 L292 94 L300 132 L232 142 Z'

export function LocationPicture({
  precision,
  caption,
  style,
}: LocationPictureProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isReducedMotion = useReducedMotion()

  let target = 0

  if (precision == 'approximate') {
    target = 1
  }

  const spread = useAnimatedValue(target)

  useEffect(
    function openOrCloseTheArea() {
      if (isReducedMotion) {
        spread.setValue(target)
        return
      }

      const movement = Animated.spring(spread, {
        toValue: target,
        friction: 9,
        tension: 60,
        useNativeDriver: canUseNativeDriver(),
      })
      movement.start()

      return function stopMovement() {
        movement.stop()
      }
    },
    [target, spread, isReducedMotion],
  )

  const exactArea = placeArea('exact')
  const approximateArea = placeArea('approximate')
  const scale = spread.interpolate({
    inputRange: [0, 1],
    outputRange: [exactArea.radius / AREA_RADIUS, 1],
  })
  const translateX = spread.interpolate({
    inputRange: [0, 1],
    outputRange: [exactArea.across, approximateArea.across],
  })
  const translateY = spread.interpolate({
    inputRange: [0, 1],
    outputRange: [exactArea.down, approximateArea.down],
  })
  const areaMovement = {
    transform: [{ translateX }, { translateY }, { scale }],
  }

  return (
    <View style={style}>
      <View accessibilityLabel={caption} role="img" style={styles.picture}>
        <Svg
          height="100%"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 320 180"
          width="100%"
        >
          <Path d={PARK} fill={design.border} />
          <Path d={RIVER} fill="none" stroke={design.border} strokeWidth={16} />
          <Path
            d={SMALL_STREETS}
            fill="none"
            stroke={design.background}
            strokeWidth={2}
          />
          <Path
            d={STREETS}
            fill="none"
            stroke={design.background}
            strokeLinejoin="round"
            strokeWidth={6}
          />
        </Svg>

        <Animated.View style={[styles.area, areaMovement]}>
          <View style={styles.areaFill} />
          <View style={styles.areaEdge} />
        </Animated.View>

        <View style={styles.personDot} />
      </View>

      <Text style={styles.caption}>{caption}</Text>
    </View>
  )
}

interface CameraPictureProps {
  frameLabel: string
  outsideLabel: string
  style?: StyleProp<ViewStyle>
}

// A receipt is white paper with dark print, in light and in dark.
const RECEIPT_PAPER = '#fbfbf9'
const RECEIPT_INK = '#6a6a70'

// The whole room with a hole where the frame is.
const OUTSIDE_THE_FRAME = 'M-200 -20 H520 V200 H-200 Z M96 30 V150 H224 V30 Z'
const FRAME_CORNERS =
  'M96 48 V30 H114 M206 30 H224 V48 M224 132 V150 H206 M114 150 H96 V132'

export function CameraPicture({
  frameLabel,
  outsideLabel,
  style,
}: CameraPictureProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View style={style}>
      <View
        accessibilityLabel={`${frameLabel}. ${outsideLabel}`}
        role="img"
        style={styles.picture}
      >
        <Svg
          height="100%"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 320 180"
          width="100%"
        >
          {/* A desk seen from above: a receipt, a mug, a letter, keys. */}
          <Rect
            fill={RECEIPT_PAPER}
            height={92}
            rx={2}
            transform="rotate(-4 160 90)"
            width={66}
            x={127}
            y={44}
          />
          <Path
            d="M138 60 H178 M138 74 H182 M139 84 H170 M140 94 H176 M141 118 H183"
            stroke={RECEIPT_INK}
            strokeLinecap="round"
            strokeWidth={3}
            transform="rotate(-4 160 90)"
          />
          <Path
            d="M38 50 C14 46 14 78 38 74"
            fill="none"
            stroke={design.mutedForeground}
            strokeLinecap="round"
            strokeWidth={7}
          />
          <Circle cx={58} cy={62} fill={design.mutedForeground} r={26} />
          <Circle cx={58} cy={62} fill={design.foreground} r={18} />
          <Rect
            fill={design.background}
            height={66}
            rx={3}
            transform="rotate(12 275 115)"
            width={84}
            x={232}
            y={88}
          />
          <Path
            d="M244 104 L274 126 L312 104"
            fill="none"
            stroke={design.mutedForeground}
            strokeWidth={2}
            transform="rotate(12 275 115)"
          />
          <Circle
            cx={262}
            cy={42}
            fill="none"
            r={11}
            stroke={design.mutedForeground}
            strokeWidth={4}
          />
          <Path
            d="M270 50 L296 70 M288 64 L282 71"
            stroke={design.mutedForeground}
            strokeLinecap="round"
            strokeWidth={5}
          />
          <Path
            d={OUTSIDE_THE_FRAME}
            fill={design.secondary}
            fillOpacity={0.72}
            fillRule="evenodd"
          />
          <Path
            d={FRAME_CORNERS}
            fill="none"
            stroke={design.primary}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
          />
        </Svg>
      </View>

      <View style={styles.legend}>
        <Text style={styles.caption}>{frameLabel}</Text>
        <Text style={styles.quietCaption}>{outsideLabel}</Text>
      </View>
    </View>
  )
}

interface ContactsPictureProps {
  contacts: PreviewContact[]
  writeHiddenContacts: (count: number) => string
  style?: StyleProp<ViewStyle>
}

export function ContactsPicture({
  contacts,
  writeHiddenContacts,
  style,
}: ContactsPictureProps) {
  const styles = useStyles(createStyles)
  const hiddenContacts = contacts.filter(function isHidden(contact) {
    return contact.use == null
  })

  return (
    <View style={[styles.list, style]}>
      {contacts.map(function drawContact(contact, position) {
        if (contact.use == null) {
          // The name is never drawn, so nobody and no screen reader reads it.
          const barWidth = { width: 56 + ((position * 37) % 64) }

          return (
            <View aria-hidden key={contact.id} style={styles.row}>
              <View style={styles.hiddenFace} />
              <View style={[styles.hiddenName, barWidth]} />
            </View>
          )
        }

        // Split into whole characters, so an emoji isn't cut in half.
        const [initial] = Array.from(contact.name)

        return (
          <View key={contact.id} style={styles.row}>
            <View style={styles.face}>
              <Text style={styles.initial}>{initial}</Text>
            </View>
            <Text style={styles.name}>{contact.name}</Text>
            <Text style={styles.use}>{contact.use}</Text>
          </View>
        )
      })}

      <Text style={styles.quietCaption}>
        {writeHiddenContacts(hiddenContacts.length)}
      </Text>
    </View>
  )
}

interface NotificationsPictureProps {
  messages: PreviewMessage[]
  countLabel: string
  style?: StyleProp<ViewStyle>
}

export function NotificationsPicture({
  messages,
  countLabel,
  style,
}: NotificationsPictureProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.list, style]}>
      <View style={styles.countLine}>
        <Text style={styles.count}>{messages.length}</Text>
        <Text style={styles.quietCaption}>{countLabel}</Text>
      </View>

      {messages.map(function drawMessage(message) {
        return (
          <View key={message.id} style={styles.messageRow}>
            <Text style={styles.time}>{message.time}</Text>
            <View style={styles.message}>
              <Text style={styles.name}>{message.title}</Text>
              <Text style={styles.messageText}>{message.text}</Text>
            </View>
          </View>
        )
      })}
    </View>
  )
}

const AREA_SIZE = AREA_RADIUS * 2
const DOT_SIZE = PERSON_DOT_RADIUS * 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    picture: {
      height: 176,
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    area: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      width: AREA_SIZE,
      height: AREA_SIZE,
      marginTop: -AREA_SIZE / 2,
      marginLeft: -AREA_SIZE / 2,
    },
    areaFill: {
      ...StyleSheet.absoluteFill,
      borderRadius: AREA_SIZE / 2,
      backgroundColor: design.primary,
      opacity: 0.11,
    },
    areaEdge: {
      ...StyleSheet.absoluteFill,
      borderRadius: AREA_SIZE / 2,
      borderWidth: 1.5,
      borderColor: design.primary,
    },
    personDot: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      width: DOT_SIZE,
      height: DOT_SIZE,
      marginTop: -DOT_SIZE / 2,
      marginLeft: -DOT_SIZE / 2,
      borderRadius: DOT_SIZE / 2,
      borderWidth: 3,
      borderColor: design.background,
      backgroundColor: design.primary,
      boxShadow: `0 0 0 1px ${design.primary}, 0 1px 6px rgba(0, 0, 0, 0.4)`,
    },
    caption: {
      marginTop: 8,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
    },
    quietCaption: {
      marginTop: 8,
      color: design.mutedForeground,
      fontSize: 13,
    },
    legend: {
      alignItems: 'flex-start',
    },
    list: {
      paddingVertical: 12,
      paddingHorizontal: 14,
      gap: 10,
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    row: {
      minHeight: 28,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    face: {
      width: 28,
      height: 28,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.primary,
    },
    initial: {
      color: design.primaryForeground,
      fontSize: 12,
      fontWeight: '600',
    },
    hiddenFace: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: design.border,
    },
    hiddenName: {
      height: 8,
      borderRadius: 4,
      backgroundColor: design.border,
    },
    name: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
    },
    use: {
      flex: 1,
      textAlign: 'right',
      color: design.mutedForeground,
      fontSize: 12,
    },
    countLine: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 8,
    },
    count: {
      color: design.foreground,
      fontSize: 32,
      fontWeight: '600',
      letterSpacing: -1,
      fontVariant: ['tabular-nums'],
    },
    messageRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    time: {
      width: 40,
      paddingTop: 9,
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
    },
    message: {
      flex: 1,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: design.radiusLarge,
      backgroundColor: design.background,
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    },
    messageText: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
