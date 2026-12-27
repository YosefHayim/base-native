import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import { Button } from './button'
import { Icon, type IconName } from './icon'
import type { ZoomStep } from './photo-grid-zoom'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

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
  const looks = useLooks(describeLooks)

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
    <View style={looks.bar}>
      <Text
        accessibilityLiveRegion={pickLiveRegion()}
        numberOfLines={1}
        style={looks.words}
      >
        {words}
      </Text>

      <View style={looks.steps}>
        <StepButton
          disabled={canGoFurther == false}
          icon="minus"
          label={smallerLabel}
          onPress={goFurther}
        />
        <View style={looks.stepLine} />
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
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.step,
      pressed && looks.pressedStep,
      disabled && looks.disabledStep,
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
      <Icon color={theme.foreground} height={16} name={icon} width={16} />
    </Pressable>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingBottom: 10,
    },
    words: {
      flex: 1,
      color: theme.foreground,
      fontSize: 15,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    steps: {
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden',
      height: theme.controlHeightSmall,
      borderRadius: theme.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: theme.secondary,
    },
    step: {
      width: 36,
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressedStep: {
      backgroundColor: theme.secondaryPressed,
    },
    disabledStep: {
      opacity: 0.35,
    },
    stepLine: {
      width: 1,
      height: 14,
      backgroundColor: theme.border,
    },
  })

  return looks
}

prepareLooks(describeLooks)
