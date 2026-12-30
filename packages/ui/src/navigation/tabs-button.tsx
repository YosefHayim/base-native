// One tab: the press, what a screen reader hears, and the mark before it moves.
import { useContext, useEffect } from 'react'
import { Pressable, type StyleProp, View, type ViewStyle } from 'react-native'

import {
  englishUnreadCountWords,
  readUnreadLabel,
} from '../buttons/unread-count-words'
import { useWords } from '../hooks/use-words'
import { writeTabId } from './tabs-page-rules'
import {
  isTriggerSelected,
  type TabsTriggerProps,
  useIsInColumn,
  useTabs,
  useTabsList,
} from './tabs-parts'
import { DrawnInDrop } from './tabs-share'
import { StillMarker } from './tabs-still-marker'

const FINGER_ROOM = { top: 4, bottom: 4 }

// What the look of one tab depends on.
export function useTabPlace(value: string) {
  const isInColumn = useIsInColumn()
  const { variant, marker } = useTabsList()
  const isUnderMarker = isTriggerSelected(marker.shownValue, value)

  return { variant, isInColumn, isUnderMarker }
}

interface TabButtonProps extends TabsTriggerProps {
  // The words of the tab. Empty when it shows more than words.
  label: string
  look: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
}

export function TabButton({
  value,
  children,
  style,
  disabled = false,
  count = null,
  hasDot = false,
  words: passedWords,
  label,
  look,
  pressedStyle,
  disabledStyle,
}: TabButtonProps) {
  const words = useWords('unreadCount', englishUnreadCountWords, passedWords)
  const { tabsId, selectedTab, orientation, rememberDisabledTab } = useTabs()
  const { variant, marker, isMarkerReady } = useTabsList()
  const isInDrop = useContext(DrawnInDrop)

  const isOpen = isTriggerSelected(selectedTab, value)
  const { onLayout, onPress, onPressIn, onPressOut } =
    marker.readChoiceEvents(value)
  let spokenLabel: string | undefined

  if (label != '') {
    spokenLabel = readUnreadLabel({
      label,
      count,
      hasDot,
      describeUnread: words.unread,
    })
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: both functions are new on every drawing and do the same
  useEffect(
    function tellDisabled() {
      if (isInDrop) {
        return
      }

      rememberDisabledTab(value, disabled)
      marker.rememberDisabled(value, disabled)

      return function forgetTab() {
        rememberDisabledTab(value, false)
        marker.rememberDisabled(value, false)
      }
    },
    [value, disabled],
  )

  const face = (
    <>
      {isOpen && isMarkerReady == false && (
        <StillMarker isInColumn={orientation == 'vertical'} variant={variant} />
      )}

      {children}
    </>
  )

  if (isInDrop) {
    return <View style={[look, disabled && disabledStyle, style]}>{face}</View>
  }

  return (
    <Pressable
      accessibilityLabel={spokenLabel}
      accessibilityRole="tab"
      aria-selected={isOpen}
      aria-disabled={disabled}
      disabled={disabled}
      hitSlop={FINGER_ROOM}
      id={writeTabId(tabsId, value)}
      onLayout={onLayout}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={function pickTriggerLook({ pressed }) {
        return [look, pressed && pressedStyle, disabled && disabledStyle, style]
      }}
    >
      {face}
    </Pressable>
  )
}
