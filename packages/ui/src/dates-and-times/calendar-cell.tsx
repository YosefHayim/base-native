import {
  type ComponentRef,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
} from 'react'
import {
  type KeyDownEvent,
  Platform,
  Pressable,
  type StyleProp,
  type View,
  type ViewStyle,
} from 'react-native'

export interface CellKeyboard {
  isTabStop: boolean
  shouldFocus: boolean
  onArrowKey: (event: KeyDownEvent) => void
  onFocusTaken: () => void
}

interface CalendarCellProps {
  label: string
  isChosen: boolean
  isDisabled: boolean
  // Without it, the cell is an ordinary button that stands alone.
  keyboard: CellKeyboard | null
  onPress: () => void
  // For a place that has to find the cell itself.
  cellRef?: RefObject<ComponentRef<typeof View> | null>
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// One day, month or year that can be pressed or reached with the arrow keys.
export function CalendarCell({
  label,
  isChosen,
  isDisabled,
  keyboard,
  onPress,
  cellRef,
  style,
  children,
}: CalendarCellProps) {
  const ownRef = useRef<ComponentRef<typeof View>>(null)
  const shownCell = cellRef ?? ownRef

  useEffect(
    function takeFocus() {
      if (keyboard?.shouldFocus) {
        shownCell.current?.focus()
        keyboard.onFocusTaken()
      }
    },
    [shownCell, keyboard],
  )

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      {...describeState(isDisabled, isChosen)}
      aria-pressed={isChosen}
      disabled={isDisabled}
      onKeyDown={keyboard?.onArrowKey}
      onPress={onPress}
      ref={shownCell}
      style={style}
      tabIndex={pickTabIndex(keyboard, isDisabled)}
    >
      {children}
    </Pressable>
  )
}

// A browser allows "selected" only for a tab or a row. For a button it says
// "pressed", which a phone doesn't know.
function describeState(isDisabled: boolean, isChosen: boolean) {
  if (Platform.OS == 'web') {
    return { 'aria-disabled': isDisabled }
  }

  return { 'aria-disabled': isDisabled, 'aria-selected': isChosen }
}

function pickTabIndex(
  keyboard: CellKeyboard | null,
  isDisabled: boolean,
): 0 | -1 {
  if (isDisabled) {
    return -1
  }

  if (keyboard == null || keyboard.isTabStop) {
    return 0
  }

  return -1
}
