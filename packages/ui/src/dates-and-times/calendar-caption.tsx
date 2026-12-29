import { type ComponentRef, type Ref, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useLocale } from '../design/locale'
import {
  ChevronDownMark,
  ChevronLeftMark,
  ChevronRightMark,
  ChevronUpMark,
} from '../icons/marks'
import { Text } from '../words-and-labels/text'
import {
  type CalendarLimits,
  type CalendarPage,
  canTurnPage,
  type PageStep,
} from './calendar-periods'
import {
  type CalendarWords,
  readPageWords,
  writePageTitle,
} from './calendar-words'

export type CalendarCaptionLayout = 'label' | 'dropdown'
export type CalendarButtonVariant = 'ghost' | 'default'

interface CalendarCaptionProps {
  page: CalendarPage
  limits: CalendarLimits
  words: CalendarWords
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
  words,
  captionLayout,
  buttonVariant,
  isMonthKnown,
  titleRef,
  onTitlePress,
  onTurn,
}: CalendarCaptionProps) {
  const looks = useLooks(describeLooks)
  const pageWords = readPageWords(page.view, words)
  const canGoBack = canTurnPage({ page, step: -1, limits })
  const canGoOn = canTurnPage({ page, step: 1, limits })

  return (
    <View style={looks.caption}>
      <TurnButton
        isDisabled={canGoBack == false}
        label={pageWords.previousLabel}
        step={-1}
        variant={buttonVariant}
        onTurn={onTurn}
      />
      {isMonthKnown && (
        <CalendarTitle
          captionLayout={captionLayout}
          hint={pageWords.titleHint}
          page={page}
          titleRef={titleRef}
          onPress={onTitlePress}
        />
      )}
      <TurnButton
        isDisabled={canGoOn == false}
        label={pageWords.nextLabel}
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
  const design = useDesign()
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
        <ChevronUpMark color={design.mutedForeground} />
      )}
      {isDropdown && page.view != 'years' && (
        <ChevronDownMark color={design.mutedForeground} />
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
  const design = useDesign()
  let arrowColor = design.foreground

  if (variant == 'default') {
    arrowColor = design.primaryForeground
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    caption: {
      alignItems: 'center',
      flexDirection: 'row',
      height: design.controlHeight,
      justifyContent: 'space-between',
    },
    title: {
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      flexDirection: 'row',
      flexShrink: 1,
      gap: design.captionGap,
      height: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingExtraSmall,
    },
    framedTitle: {
      borderColor: design.border,
      borderWidth: 1,
    },
    hoveredTitle: {
      backgroundColor: design.accent,
    },
    pressedTitle: {
      backgroundColor: design.secondaryPressed,
    },
    titleLabel: {
      color: design.foreground,
      flexShrink: 1,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    turnButton: {
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      height: design.controlHeight,
      justifyContent: 'center',
      width: design.controlHeight,
    },
    filledTurnButton: {
      backgroundColor: design.primary,
    },
    disabledTurnButton: {
      opacity: design.disabledOpacity,
    },
  })

  return looks
}

prepareLooks(describeLooks)
