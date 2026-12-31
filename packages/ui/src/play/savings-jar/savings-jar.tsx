import { useEffect } from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import {
  type NumberEffect,
  useNumberEffect,
} from '../../motion/moving-number/moving-number'
import {
  NumberTicker,
  useNumberWriter,
} from '../../motion/number-ticker/number-ticker'
import { Text } from '../../words-and-labels/text/text'
import { JarBack, JarFront, JarGlow, JarLid } from './glass'
import {
  findFilledShare,
  GOAL_Y,
  listMarkAmounts,
  SHEET_HEIGHT,
  SHEET_WIDTH,
} from './level'
import { JarLiquid, useLiquidMotion } from './liquid'

export type SavingsJarSize = 'sm' | 'md' | 'lg'

interface SavingsJarProps {
  value: number
  max: number
  label: string
  markEvery?: number
  format?: (amount: number) => string
  numberEffect?: NumberEffect
  showCaption?: boolean
  size?: SavingsJarSize
  style?: StyleProp<ViewStyle>
}

export function SavingsJar({
  value,
  max,
  label,
  markEvery = max / 4,
  format: passedFormat,
  numberEffect: passedNumberEffect,
  showCaption: isCaptionShown = true,
  size = 'md',
  style,
}: SavingsJarProps) {
  const styles = useStyles(createStyles)
  const numberEffect = useNumberEffect(passedNumberEffect, 'roll')
  const writeInLanguage = useNumberWriter()
  const format = passedFormat ?? writeInLanguage
  const filledShare = findFilledShare(value, max)
  const isFull = filledShare == 1
  const liquid = useLiquidMotion(filledShare)
  const lid = useLidMotion(isFull)
  const scale = pickScale(size)

  const jarSize = {
    width: SHEET_WIDTH * scale,
    height: SHEET_HEIGHT * scale,
  }

  const sheetPlace = {
    top: (jarSize.height - SHEET_HEIGHT) / 2,
    start: (jarSize.width - SHEET_WIDTH) / 2,
    transform: [{ scale }],
  }

  const goalPlace = { top: GOAL_Y * scale - GOAL_TEXT_HEIGHT }

  const lidLook = {
    opacity: lid,
    transform: [
      {
        translateY: lid.interpolate({
          inputRange: [0, 1],
          outputRange: [-LID_LIFT, 0],
        }),
      },
    ],
  }

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={filledShare * max}
      aria-valuetext={`${format(value)} / ${format(max)}`}
      accessible
      style={[styles.frame, style]}
    >
      <View style={jarSize}>
        <View style={[styles.sheet, sheetPlace]}>
          <JarBack />
          <Animated.View style={[styles.layer, { opacity: liquid.level }]}>
            <JarGlow />
          </Animated.View>
          <JarLiquid liquid={liquid} />
          <View style={styles.layer}>
            <JarFront
              markAmounts={listMarkAmounts(markEvery, max)}
              max={max}
              value={value}
            />
          </View>
          <Animated.View style={[styles.layer, lidLook]}>
            <JarLid />
          </Animated.View>
        </View>

        <Text numberOfLines={1} style={[styles.goal, goalPlace]}>
          {format(max)}
        </Text>
      </View>

      {isCaptionShown && (
        <View style={styles.caption}>
          <NumberTicker
            format={format}
            numberEffect={numberEffect}
            size={pickAmountSize(size)}
            style={styles.amount}
            value={value}
          />
          <Text style={styles.label}>{label}</Text>
        </View>
      )}
    </View>
  )
}

const GOAL_TEXT_HEIGHT = 23
const LID_LIFT = 34
const LIQUID_SETTLES_MILLISECONDS = 1200

// The lid waits until the last drop is in and the liquid has calmed down.
function useLidMotion(isFull: boolean) {
  const isMotionReduced = useReducedMotion()
  const lid = useAnimatedValue(Number(isFull))

  useEffect(
    function moveLid() {
      if (isMotionReduced) {
        lid.setValue(Number(isFull))
        return
      }

      const moving = Animated.spring(lid, {
        toValue: Number(isFull),
        delay: Number(isFull) * LIQUID_SETTLES_MILLISECONDS,
        stiffness: 170,
        damping: 19,
        mass: 1,
        useNativeDriver: canUseNativeDriver(),
      })

      moving.start()

      return function stopMoving() {
        moving.stop()
      }
    },
    [isFull, isMotionReduced, lid],
  )

  return lid
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'center',
      alignItems: 'center',
      gap: design.dialogGap,
    },
    sheet: {
      position: 'absolute',
      width: SHEET_WIDTH,
      height: SHEET_HEIGHT,
    },
    layer: {
      position: 'absolute',
      top: 0,
      start: 0,
    },
    goal: {
      position: 'absolute',
      start: 0,
      end: 0,
      color: design.foreground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      fontWeight: '500',
      lineHeight: 14,
      opacity: 0.7,
      textAlign: 'center',
    },
    caption: {
      alignItems: 'center',
    },
    amount: {
      alignSelf: 'center',
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
  })

  return styles
}

function pickScale(size: SavingsJarSize): number {
  switch (size) {
    case 'sm':
      return 0.5

    case 'md':
      return 0.8

    case 'lg':
      return 1
  }
}

function pickAmountSize(size: SavingsJarSize): 'sm' | 'md' {
  if (size == 'sm') {
    return 'sm'
  }

  return 'md'
}

prepareStyles(createStyles)
