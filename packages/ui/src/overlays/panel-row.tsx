import {
  Children,
  type ReactNode,
  type RefObject,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityRole,
  Platform,
  Pressable,
  type StyleProp,
  type TextStyle,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { useStyles } from '../design/design-provider'
import { useRowHeight } from '../hooks/use-row-height'
import { areOnlyWords } from '../words-and-labels/plain-words'
import { Text } from '../words-and-labels/text/text'
import { SharedMarkedRow } from './floating-panel/floating-panel'
import { nameRole } from './floating-panel/page'
import { describePanelLooks } from './panel-looks'

export type PanelRowRole =
  'menuitem' | 'menuitemcheckbox' | 'menuitemradio' | 'option'

interface PanelRowProps {
  children: ReactNode
  role: PanelRowRole
  onPress: () => void
  disabled?: boolean
  isChosen?: boolean | 'mixed' | undefined
  isInset?: boolean
  // Leads to the page that is open now.
  isCurrentPage?: boolean
  // Opens more rows under itself.
  isExpanded?: boolean
  rowRef?: RefObject<ViewInstance | null>
  style?: StyleProp<ViewStyle>
}

interface PanelWordsProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

// One row of a menu or a list. The mouse, the keys and a finger mark it alike.
export function PanelRow({
  children,
  role,
  onPress,
  disabled = false,
  isChosen,
  isInset = false,
  isCurrentPage = false,
  isExpanded,
  rowRef,
  style,
}: PanelRowProps) {
  const styles = useStyles(describePanelLooks)
  const rowHeight = useRowHeight()
  const ownRef = useRef<ViewInstance | null>(null)
  const node = rowRef ?? ownRef
  const rowId = useId()
  const isMarked = useContext(SharedMarkedRow) == rowId
  const [isFocused, setIsFocused] = useState(false)

  useLayoutEffect(
    function nameRowInBrowser() {
      nameRole(node.current, role)
    },
    [node, role],
  )

  function pickRowLook({ pressed }: { pressed: boolean }) {
    const isPointed = (pressed || isFocused || isMarked) && disabled == false

    return [
      styles.row,
      { minHeight: rowHeight },
      isInset && styles.inset,
      isPointed && styles.rowPointed,
      isMarked && styles.rowMarked,
      disabled && styles.rowDisabled,
      style,
    ]
  }

  return (
    <Pressable
      accessibilityRole={pickPhoneRole(role)}
      aria-disabled={disabled}
      {...describeChoice(role, isChosen)}
      {...describeCurrentPage(isCurrentPage)}
      aria-current={isCurrentPage && 'page'}
      aria-expanded={isExpanded}
      aria-haspopup={pickPopup(isExpanded)}
      disabled={disabled}
      nativeID={rowId}
      onBlur={function dropMark() {
        setIsFocused(false)
      }}
      onFocus={function takeMark() {
        setIsFocused(true)
      }}
      onPress={onPress}
      ref={node}
      style={pickRowLook}
    >
      {children}
    </Pressable>
  )
}

// Plain words get the row's look. What the app drew itself stays as it is.
export function PanelWords({ children, style }: PanelWordsProps) {
  const styles = useStyles(describePanelLooks)

  // `Pack of {size}` is one label, so it stays one text.
  if (areOnlyWords(children)) {
    return <Text style={[styles.words, style]}>{children}</Text>
  }

  return Children.map(children, function showWord(child) {
    if (typeof child == 'number') {
      return <Text style={[styles.words, style]}>{child}</Text>
    }

    if (typeof child != 'string') {
      return child
    }

    if (child.trim() == '') {
      return null
    }

    return <Text style={[styles.words, style]}>{child}</Text>
  })
}

function pickPhoneRole(role: PanelRowRole): AccessibilityRole {
  switch (role) {
    case 'menuitem':
      return 'menuitem'

    case 'menuitemcheckbox':
      return 'checkbox'

    case 'menuitemradio':
      return 'radio'

    case 'option':
      return 'button'
  }
}

function describeChoice(
  role: PanelRowRole,
  isChosen: boolean | 'mixed' | undefined,
) {
  if (isChosen == null) {
    return {}
  }

  if (role == 'option') {
    return { 'aria-selected': isChosen == true }
  }

  return { 'aria-checked': isChosen }
}

// A browser hears it from aria-current. A phone knows only selected.
function describeCurrentPage(isCurrentPage: boolean) {
  if (isCurrentPage == false || Platform.OS == 'web') {
    return {}
  }

  return { 'aria-selected': true }
}

function pickPopup(isExpanded: boolean | undefined) {
  if (isExpanded == null || Platform.OS != 'web') {
    return undefined
  }

  return 'menu'
}
