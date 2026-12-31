import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import { Button } from '../../buttons/button/button'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { Icon, type IconName } from '../../icons/icon/icon'
import { Text } from '../../words-and-labels/text/text'
import type { ZoomStep } from './zoom'

interface PhotoGridToolbarProps {
  words: string | undefined
  isSelecting: boolean
  canGoCloser: boolean
  canGoFurther: boolean
  chooseLabel: string
  doneLabel: string
  largerLabel: string
  smallerLabel: string
  onStep: (step: ZoomStep) => void
  onSelectingPress: () => void
}

interface StepButtonProps {
  icon: IconName
  label: string
  disabled: boolean
  onPress: () => void
}

export function PhotoGridToolbar({
  words,
  isSelecting,
  canGoCloser,
  canGoFurther,
  chooseLabel,
  doneLabel,
  largerLabel,
  smallerLabel,
  onStep,
  onSelectingPress,
}: PhotoGridToolbarProps) {
  const styles = useStyles(createStyles)

  function goCloser() {
    onStep('closer')
  }

  function goFurther() {
    onStep('further')
  }

  function pickLabel() {
    if (isSelecting) {
      return doneLabel
    }

    return chooseLabel
  }

  // The count is worth saying aloud, the days that scroll by are not.
  function pickLiveRegion() {
    if (isSelecting) {
      return 'polite'
    }

    return 'none'
  }

  return (
    <View style={styles.bar}>
      <Text
        accessibilityLiveRegion={pickLiveRegion()}
        numberOfLines={1}
        style={styles.words}
      >
        {words}
      </Text>

      <View style={styles.steps}>
        <StepButton
          disabled={canGoFurther == false}
          icon="minus"
          label={smallerLabel}
          onPress={goFurther}
        />
        <View style={styles.stepLine} />
        <StepButton
          disabled={canGoCloser == false}
          icon="plus"
          label={largerLabel}
          onPress={goCloser}
        />
      </View>

      <Button
        entrance="none"
        label={pickLabel()}
        onPress={onSelectingPress}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

function StepButton({ icon, label, disabled, onPress }: StepButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.step,
      pressed && styles.pressedStep,
      disabled && styles.disabledStep,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={pickLook}
    >
      <Icon color={design.foreground} height={16} name={icon} width={16} />
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingBottom: 10,
    },
    words: {
      flex: 1,
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    steps: {
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden',
      height: design.controlHeightSmall,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    step: {
      width: 36,
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      ...drawInsideRing(design.radiusMedium),
    },
    pressedStep: {
      backgroundColor: design.secondaryPressed,
    },
    disabledStep: {
      opacity: 0.35,
    },
    stepLine: {
      width: 1,
      height: 14,
      backgroundColor: design.border,
    },
  })

  return styles
}

prepareStyles(createStyles)
