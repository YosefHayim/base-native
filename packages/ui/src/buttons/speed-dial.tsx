import { useEffect } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useFadeScale, useTimeScale } from '../hooks/use-reduced-motion'
import { Icon, type IconName } from '../icons/icon'
import { CloseIcon } from '../icons/single/close-glyph'
import { PlusIcon } from '../icons/single/plus-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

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

interface SpeedDialWords {
  openLabel: string
  closeLabel: string
}

interface SpeedDialOpenControl {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
}

interface SpeedDialProps extends SpeedDialWords, SpeedDialOpenControl {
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
  const styles = useStyles(createStyles)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const timeScale = useTimeScale()
  const fadeScale = useFadeScale()
  const reveal = useAnimatedValue(pickReveal(isOpen))
  const rise = useAnimatedValue(pickRise(isOpen))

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

      if (press != null) {
        press()
      }
    }

    changeOpen(afterTap.open)
  }

  const riseLook = {
    opacity: reveal,
    transform: [{ translateY: rise }],
  }
  const stageLook = pickStageLook(isOpen, styles)
  const roundLabel = pickRoundLabel(isOpen, openLabel, closeLabel)

  return (
    <Entrance preset={entrance} style={style}>
      <View style={stageLook}>
        <SpeedDialScrim
          isOpen={isOpen}
          label={closeLabel}
          onPress={handleScrimPress}
        />

        <View style={styles.stackColumn}>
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
  const styles = useStyles(createStyles)

  if (isOpen == false) {
    return null
  }

  return (
    <View style={styles.scrim}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        onPress={onPress}
        style={styles.scrimPress}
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
  const styles = useStyles(createStyles)

  if (isOpen == false) {
    return null
  }

  return (
    <Animated.View style={[styles.stack, riseLook]}>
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
  const styles = useStyles(createStyles)

  function handlePress() {
    onPressButton(button)
  }

  function showFace({ pressed }: SpeedDialFace) {
    const circleLook = pickCircleLook(pressed, styles)
    const plateLook = pickPlateLook(pressed, styles)

    return (
      <View style={styles.labeledButton}>
        <View style={plateLook}>
          <Text style={styles.buttonLabel}>{button.label}</Text>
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
  const styles = useStyles(createStyles)

  function handlePress() {
    onPress()
  }

  function pickRoundLook({ pressed }: SpeedDialFace) {
    if (pressed) {
      return [styles.round, styles.roundPressed]
    }

    return styles.round
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-expanded={isOpen}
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
    return <CloseIcon color={design.primaryForeground} width={MARK_SIZE} />
  }

  return <PlusIcon color={design.primaryForeground} width={MARK_SIZE} />
}

const OPEN_STAGE_HEIGHT = 300
const ROUND_SIDE = 56
const ROUND_RADIUS = 28
const LABELED_SIDE = 40
const LABELED_RADIUS = 20
const MARK_SIZE = 20
const ICON_SIZE = 18
const REVEAL_MILLISECONDS = 200
const RISE_DISTANCE = 8

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      zIndex: 1,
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
      borderWidth: 1,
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
      borderWidth: 1,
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickStageLook(isOpen: boolean, styles: Styles) {
  if (isOpen) {
    return [styles.stage, styles.stageOpen]
  }

  return styles.stage
}

function pickCircleLook(isPressed: boolean, styles: Styles) {
  if (isPressed) {
    return [styles.circle, styles.circlePressed]
  }

  return styles.circle
}

function pickPlateLook(isPressed: boolean, styles: Styles) {
  if (isPressed) {
    return [styles.labelPlate, styles.labelPlatePressed]
  }

  return styles.labelPlate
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
    return 1
  }

  return 0
}

function pickRise(isOpen: boolean): number {
  if (isOpen) {
    return 0
  }

  return RISE_DISTANCE
}

prepareStyles(createStyles)
