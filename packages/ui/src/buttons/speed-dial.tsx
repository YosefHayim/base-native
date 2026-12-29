import { useEffect, useState } from 'react'
import {
  Animated,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useFadeScale, useTimeScale } from '../hooks/use-reduced-motion'
import { Icon, type IconName } from '../icons/icon'
import { CloseMark, PlusMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'

export type SpeedDialTap = 'round' | 'labeled' | 'scrim'

export interface SpeedDialAfterTap {
  open: boolean
  runsButton: boolean
}

export interface SpeedDialButton {
  id: string
  label: string
  icon: IconName
  onPress?: () => void
}

interface SpeedDialLabels {
  openLabel: string
  closeLabel: string
}

interface SpeedDialOpenControl {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
}

interface SpeedDialProps extends SpeedDialLabels, SpeedDialOpenControl {
  buttons: readonly SpeedDialButton[]
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SpeedDialRise {
  opacity: Animated.Value
  transform: { translateY: Animated.Value }[]
}

interface SpeedDialScrimProps {
  isOpen: boolean
  label: string
  onPress: () => void
}

interface SpeedDialStackProps {
  buttons: readonly SpeedDialButton[]
  isOpen: boolean
  onPressButton: (button: SpeedDialButton) => void
  riseLook: SpeedDialRise
}

interface SpeedDialLabeledButtonProps {
  button: SpeedDialButton
  onPressButton: (button: SpeedDialButton) => void
}

interface SpeedDialRoundProps {
  isOpen: boolean
  label: string
  onPress: () => void
}

interface SpeedDialGlyphProps {
  isOpen: boolean
}

interface SpeedDialFace {
  pressed: boolean
}

export function pickSpeedDialTap(
  tap: SpeedDialTap,
  isOpen: boolean,
): SpeedDialAfterTap {
  switch (tap) {
    case 'round':
      return pickRoundTap(isOpen)

    case 'labeled':
      return pickLabeledTap()

    case 'scrim':
      return pickScrimTap()
  }
}

function pickRoundTap(isOpen: boolean): SpeedDialAfterTap {
  const nextOpen = isOpen == false

  return {
    open: nextOpen,
    runsButton: false,
  }
}

function pickLabeledTap(): SpeedDialAfterTap {
  return {
    open: false,
    runsButton: true,
  }
}

function pickScrimTap(): SpeedDialAfterTap {
  return {
    open: false,
    runsButton: false,
  }
}

export function SpeedDial({
  buttons,
  open,
  defaultOpen = false,
  onOpenChange,
  openLabel,
  closeLabel,
  style,
  entrance,
}: SpeedDialProps) {
  const looks = useLooks(describeLooks)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const timeScale = useTimeScale()
  const fadeScale = useFadeScale()
  const [reveal] = useState(function createReveal() {
    return new Animated.Value(pickReveal(isOpen))
  })
  const [rise] = useState(function createRise() {
    return new Animated.Value(pickRise(isOpen))
  })

  useEffect(
    function playReveal() {
      const isNativeDriver = canUseNativeDriver()
      const nextReveal = pickReveal(isOpen)
      const nextRise = pickRise(isOpen)

      const fade = Animated.timing(reveal, {
        toValue: nextReveal,
        duration: REVEAL_MILLISECONDS * fadeScale,
        useNativeDriver: isNativeDriver,
      })

      const lift = Animated.timing(rise, {
        toValue: nextRise,
        duration: REVEAL_MILLISECONDS * timeScale,
        useNativeDriver: isNativeDriver,
      })

      const revealMotion = Animated.parallel([fade, lift])

      revealMotion.start()

      return function stopReveal() {
        revealMotion.stop()
      }
    },
    [fadeScale, isOpen, reveal, rise, timeScale],
  )

  function handleRoundPress() {
    const afterTap = pickSpeedDialTap('round', isOpen)

    changeOpen(afterTap.open)
  }

  function handleScrimPress() {
    const afterTap = pickSpeedDialTap('scrim', isOpen)

    changeOpen(afterTap.open)
  }

  function handleButtonPress(button: SpeedDialButton) {
    const afterTap = pickSpeedDialTap('labeled', isOpen)

    if (afterTap.runsButton) {
      const press = button.onPress
      const isMissingPress = press == null

      if (isMissingPress == false) {
        press()
      }
    }

    changeOpen(afterTap.open)
  }

  const riseLook = {
    opacity: reveal,
    transform: [{ translateY: rise }],
  }
  const stageLook = pickStageLook(isOpen, looks)
  const roundLabel = pickRoundLabel(isOpen, openLabel, closeLabel)

  return (
    <Entrance preset={entrance} style={style}>
      <View style={stageLook}>
        <SpeedDialScrim
          isOpen={isOpen}
          label={closeLabel}
          onPress={handleScrimPress}
        />

        <View style={looks.stackColumn}>
          <SpeedDialStack
            buttons={buttons}
            isOpen={isOpen}
            onPressButton={handleButtonPress}
            riseLook={riseLook}
          />

          <SpeedDialRound
            isOpen={isOpen}
            label={roundLabel}
            onPress={handleRoundPress}
          />
        </View>
      </View>
    </Entrance>
  )
}

function SpeedDialScrim({ isOpen, label, onPress }: SpeedDialScrimProps) {
  const looks = useLooks(describeLooks)

  if (isOpen == false) {
    return null
  }

  return (
    <View style={looks.scrim}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        onPress={onPress}
        style={looks.scrimPress}
      />
    </View>
  )
}

function SpeedDialStack({
  buttons,
  isOpen,
  onPressButton,
  riseLook,
}: SpeedDialStackProps) {
  const looks = useLooks(describeLooks)

  if (isOpen == false) {
    return null
  }

  return (
    <Animated.View style={[looks.stack, riseLook]}>
      {buttons.map(function showButton(button) {
        return (
          <SpeedDialLabeledButton
            key={button.id}
            button={button}
            onPressButton={onPressButton}
          />
        )
      })}
    </Animated.View>
  )
}

function SpeedDialLabeledButton({
  button,
  onPressButton,
}: SpeedDialLabeledButtonProps) {
  const looks = useLooks(describeLooks)

  function handlePress() {
    onPressButton(button)
  }

  function showFace({ pressed }: SpeedDialFace) {
    const circleLook = pickCircleLook(pressed, looks)
    const plateLook = pickPlateLook(pressed, looks)

    return (
      <View style={looks.labeledButton}>
        <View style={plateLook}>
          <Text style={looks.buttonLabel}>{button.label}</Text>
        </View>

        <View style={circleLook}>
          <Icon
            color="foreground"
            height={ICON_SIZE}
            name={button.icon}
            width={ICON_SIZE}
          />
        </View>
      </View>
    )
  }

  return (
    <Pressable accessibilityRole="button" onPress={handlePress}>
      {showFace}
    </Pressable>
  )
}

function SpeedDialRound({ isOpen, label, onPress }: SpeedDialRoundProps) {
  const looks = useLooks(describeLooks)

  function handlePress() {
    onPress()
  }

  function pickRoundLook({ pressed }: SpeedDialFace) {
    if (pressed) {
      return [looks.round, looks.roundPressed]
    }

    return looks.round
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ expanded: isOpen }}
      onPress={handlePress}
      style={pickRoundLook}
    >
      <SpeedDialGlyph isOpen={isOpen} />
    </Pressable>
  )
}

function SpeedDialGlyph({ isOpen }: SpeedDialGlyphProps) {
  const design = useDesign()

  if (isOpen) {
    return <CloseMark color={design.primaryForeground} size={MARK_SIZE} />
  }

  return <PlusMark color={design.primaryForeground} size={MARK_SIZE} />
}

const OPEN_STAGE_HEIGHT = 300
const ROUND_SIDE = 56
const ROUND_RADIUS = 28
const LABELED_SIDE = 40
const LABELED_RADIUS = 20
const MARK_SIZE = 20
const ICON_SIZE = 18
const BORDER_WIDTH = 1
const REVEAL_MILLISECONDS = 200
const REVEAL_HIDDEN = 0
const REVEAL_SHOWN = 1
const RISE_REST = 0
const RISE_DISTANCE = 8
const STACK_LAYER = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    stage: {
      width: '100%',
      position: 'relative',
      justifyContent: 'flex-end',
      alignItems: 'flex-end',
      padding: design.dialogGap,
    },
    stageOpen: {
      minHeight: OPEN_STAGE_HEIGHT,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      zIndex: 0,
      backgroundColor: design.scrim,
    },
    scrimPress: {
      ...StyleSheet.absoluteFill,
    },
    stackColumn: {
      zIndex: STACK_LAYER,
      position: 'relative',
      alignItems: 'flex-end',
      gap: design.actionGap,
    },
    stack: {
      alignItems: 'flex-end',
      gap: design.actionGap,
    },
    labeledButton: {
      marginEnd: (ROUND_SIDE - LABELED_SIDE) / 2,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    labelPlate: {
      backgroundColor: design.card,
      borderColor: design.border,
      borderWidth: BORDER_WIDTH,
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.buttonPaddingSmall,
      paddingVertical: design.captionGap,
    },
    labelPlatePressed: {
      backgroundColor: design.secondaryPressed,
    },
    buttonLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    circle: {
      width: LABELED_SIDE,
      height: LABELED_SIDE,
      borderRadius: LABELED_RADIUS,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.card,
      borderColor: design.border,
      borderWidth: BORDER_WIDTH,
    },
    circlePressed: {
      backgroundColor: design.secondaryPressed,
    },
    round: {
      width: ROUND_SIDE,
      height: ROUND_SIDE,
      borderRadius: ROUND_RADIUS,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.primary,
    },
    roundPressed: {
      backgroundColor: design.primaryPressed,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickStageLook(isOpen: boolean, looks: Looks) {
  if (isOpen) {
    return [looks.stage, looks.stageOpen]
  }

  return looks.stage
}

function pickCircleLook(isPressed: boolean, looks: Looks) {
  if (isPressed) {
    return [looks.circle, looks.circlePressed]
  }

  return looks.circle
}

function pickPlateLook(isPressed: boolean, looks: Looks) {
  if (isPressed) {
    return [looks.labelPlate, looks.labelPlatePressed]
  }

  return looks.labelPlate
}

function pickRoundLabel(
  isOpen: boolean,
  openLabel: string,
  shutLabel: string,
): string {
  if (isOpen) {
    return shutLabel
  }

  return openLabel
}

function pickReveal(isOpen: boolean): number {
  if (isOpen) {
    return REVEAL_SHOWN
  }

  return REVEAL_HIDDEN
}

function pickRise(isOpen: boolean): number {
  if (isOpen) {
    return RISE_REST
  }

  return RISE_DISTANCE
}

function canUseNativeDriver(): boolean {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return false
  }

  return true
}

prepareLooks(describeLooks)
