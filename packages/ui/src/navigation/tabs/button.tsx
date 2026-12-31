// One tab: the press, what a screen reader hears, and the mark before it moves.
import { type ReactNode, useContext, useEffect } from 'react'
import { Pressable, type StyleProp, View, type ViewStyle } from 'react-native'

import {
  englishUnreadCountWords,
  readUnreadLabel,
} from '../buttons/unread-count-words'
import { useWords } from '../hooks/use-words'
import { writeTabId } from './tabs-page-rules'
import {
  isTriggerSelected,
  type TabSettings,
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

interface TabButtonProps extends TabSettings {
  children: ReactNode
  // The name from the app, for a tab that shows an icon.
  label?: string
  // The words that are shown. Null when there are none.
  shownWords: string | null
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
  shownWords,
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
  const tabName = label ?? shownWords
  let unreadLabel: string | undefined

  if (tabName != null) {
    unreadLabel = readUnreadLabel({
      label: tabName,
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
      accessibilityLabel={unreadLabel ?? label}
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
