import { type ComponentRef, type Ref, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import {
  type CalendarLimits,
  type CalendarPage,
  canTurnPage,
  type PageStep,
} from './calendar-periods'
import {
  type CalendarLabels,
  readPageWords,
  writePageTitle,
} from './calendar-words'
import { useLocale } from './locale'
import {
  ChevronDownMark,
  ChevronLeftMark,
  ChevronRightMark,
  ChevronUpMark,
} from './marks'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type CalendarCaptionLayout = 'label' | 'dropdown'
export type CalendarButtonVariant = 'ghost' | 'default'

interface CalendarCaptionProps {
  page: CalendarPage
  limits: CalendarLimits
  labels: CalendarLabels
  captionLayout: CalendarCaptionLayout
  buttonVariant: CalendarButtonVariant
  isMonthKnown: boolean
  titleRef: Ref<ComponentRef<typeof View>>
  onTitlePress: () => void
  onTurn: (step: PageStep) => void
}

interface CalendarTitleProps {
  page: CalendarPage
  hint: string
  captionLayout: CalendarCaptionLayout
  titleRef: Ref<ComponentRef<typeof View>>
  onPress: () => void
}

interface TurnButtonProps {
  label: string
  step: PageStep
  isDisabled: boolean
  variant: CalendarButtonVariant
  onTurn: (step: PageStep) => void
}

// The title between the back and next arrows.
export function CalendarCaption({
  page,
  limits,
  labels,
  captionLayout,
  buttonVariant,
  isMonthKnown,
  titleRef,
  onTitlePress,
  onTurn,
}: CalendarCaptionProps) {
  const looks = useLooks(describeLooks)
  const words = readPageWords(page.view, labels)
  const canGoBack = canTurnPage({ page, step: -1, limits })
  const canGoOn = canTurnPage({ page, step: 1, limits })

  return (
    <View style={looks.caption}>
      <TurnButton
        isDisabled={canGoBack == false}
        label={words.previousLabel}
        step={-1}
        variant={buttonVariant}
        onTurn={onTurn}
      />
      {isMonthKnown && (
        <CalendarTitle
          captionLayout={captionLayout}
          hint={words.titleHint}
          page={page}
          titleRef={titleRef}
          onPress={onTitlePress}
        />
      )}
      <TurnButton
        isDisabled={canGoOn == false}
        label={words.nextLabel}
        step={1}
        variant={buttonVariant}
        onTurn={onTurn}
      />
    </View>
  )
}

function CalendarTitle({
  page,
  hint,
  captionLayout,
  titleRef,
  onPress,
}: CalendarTitleProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const [isHovered, setIsHovered] = useState(false)
  const locale = useLocale()
  const title = writePageTitle(page, locale)
  const isDropdown = captionLayout == 'dropdown'

  function markHovered() {
    setIsHovered(true)
  }

  function clearHovered() {
    setIsHovered(false)
  }

  function pickTitleLook({ pressed }: { pressed: boolean }) {
    return [
      looks.title,
      isDropdown && looks.framedTitle,
      isHovered && looks.hoveredTitle,
      pressed && looks.pressedTitle,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={`${title}, ${hint}`}
      accessibilityRole="button"
      onHoverIn={markHovered}
      onHoverOut={clearHovered}
      onPress={onPress}
      ref={titleRef}
      style={pickTitleLook}
    >
      <Text numberOfLines={1} style={looks.titleLabel}>
        {title}
      </Text>
      {isDropdown && page.view == 'years' && (
        <ChevronUpMark color={theme.mutedForeground} />
      )}
      {isDropdown && page.view != 'years' && (
        <ChevronDownMark color={theme.mutedForeground} />
      )}
    </Pressable>
  )
}

function TurnButton({
  label,
  step,
  isDisabled,
  variant,
  onTurn,
}: TurnButtonProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  let arrowColor = theme.foreground

  if (variant == 'default') {
    arrowColor = theme.primaryForeground
  }

  function turn() {
    onTurn(step)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={turn}
      style={[
        looks.turnButton,
        variant == 'default' && looks.filledTurnButton,
        isDisabled && looks.disabledTurnButton,
      ]}
    >
      {step == -1 && <ChevronLeftMark color={arrowColor} />}
      {step == 1 && <ChevronRightMark color={arrowColor} />}
    </Pressable>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    caption: {
      alignItems: 'center',
      flexDirection: 'row',
      height: theme.controlHeight,
      justifyContent: 'space-between',
    },
    title: {
      alignItems: 'center',
      borderRadius: theme.radiusMedium,
      flexDirection: 'row',
      flexShrink: 1,
      gap: theme.captionGap,
      height: theme.controlHeightSmall,
      paddingHorizontal: theme.buttonPaddingExtraSmall,
    },
    framedTitle: {
      borderColor: theme.border,
      borderWidth: 1,
    },
    hoveredTitle: {
      backgroundColor: theme.accent,
    },
    pressedTitle: {
      backgroundColor: theme.secondaryPressed,
    },
    titleLabel: {
      color: theme.foreground,
      flexShrink: 1,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    turnButton: {
      alignItems: 'center',
      borderRadius: theme.radiusMedium,
      height: theme.controlHeight,
      justifyContent: 'center',
      width: theme.controlHeight,
    },
    filledTurnButton: {
      backgroundColor: theme.primary,
    },
    disabledTurnButton: {
      opacity: theme.disabledOpacity,
    },
  })

  return looks
}

prepareLooks(describeLooks)
