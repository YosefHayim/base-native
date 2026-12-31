import { type ComponentRef, type Ref, useState } from 'react'
import { Pressable, View } from 'react-native'
import { useLocale } from '../design/locale'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { ChevronLeftIcon } from '../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { ChevronUpIcon } from '../icons/single/chevron-up-glyph'
import { Text } from '../words-and-labels/text'
import { useCalendarLooks } from './calendar-looks'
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
  const looks = useCalendarLooks()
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
  const looks = useCalendarLooks()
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
        <ChevronUpIcon color={looks.titleArrow.color} width={16} />
      )}
      {isDropdown && page.view != 'years' && (
        <ChevronDownIcon color={looks.titleArrow.color} width={16} />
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
  const looks = useCalendarLooks()
  let arrowColor = looks.turnArrow.color

  if (variant == 'default') {
    arrowColor = looks.filledTurnArrow.color
  }

  function turn() {
    onTurn(step)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      onPress={turn}
      style={[
        looks.turnButton,
        variant == 'default' && looks.filledTurnButton,
        isDisabled && looks.disabledTurnButton,
      ]}
    >
      {step == -1 && <ChevronLeftIcon color={arrowColor} width={16} />}
      {step == 1 && <ChevronRightIcon color={arrowColor} width={16} />}
    </Pressable>
  )
}
