// How a native select works. How it looks is in native-select.tsx.
import {
  Children,
  createContext,
  type ElementType,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from 'react'
import {
  type KeyDownEvent,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { nameWithChoice } from '../../design/spoken-name'
import { useSpokenLabel } from '../../fields/field/words'
import { useOwnValue } from '../../hooks/use-own-value'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { FILLS_THE_PLACE, splitPlace } from '../../motion/style-places'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import { opensPanel } from '../../overlays/panel-keys'
import { PanelRow } from '../../overlays/panel-row'
import {
  areOnlyWords,
  readPlainWords,
} from '../../words-and-labels/plain-words'
import { Text } from '../../words-and-labels/text/text'

export type NativeSelectSize = 'sm' | 'md'

export interface NativeSelectProps {
  // What a screen reader says before the choice. Nothing is shown.
  label?: string
  value?: string
  defaultValue?: string
  onValueChange?: (selected: string) => void
  size?: NativeSelectSize
  disabled?: boolean
  invalid?: boolean
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface NativeSelectOptionProps {
  value: string
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export interface NativeSelectOptGroupProps {
  label: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

// The two components of native-select.tsx, to find the chosen words among them.
interface OptionKinds {
  optionKind: ElementType
  groupKind: ElementType
}

interface NativeSelectListProps
  extends Omit<NativeSelectProps, 'size'>,
    OptionKinds {
  anchorStyle: StyleProp<ViewStyle>
  triggerStyle: StyleProp<ViewStyle>
  chosenStyle: StyleProp<TextStyle>
  // What marks that the box opens.
  sign: ReactNode
}

interface NativeSelectRowProps extends NativeSelectOptionProps {
  selectedStyle: StyleProp<ViewStyle>
  wordsStyle: StyleProp<TextStyle>
}

interface PlainWordsProps {
  children: ReactNode
  style: StyleProp<TextStyle>
}

interface NativeSelectShare {
  isSelectDisabled: boolean
  selectedChoice: string | null
  choose: (choice: string) => void
  closeList: () => void
}

interface ChosenSearch extends OptionKinds {
  selectedChoice: string
}

const SharedNativeSelect = createContext<NativeSelectShare | null>(null)

export function NativeSelectList({
  label,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  children,
  style,
  entrance,
  optionKind,
  groupKind,
  anchorStyle,
  triggerStyle,
  chosenStyle,
  sign,
}: NativeSelectListProps) {
  const spokenName = useSpokenLabel(label)
  const anchorNode = useRef<ViewInstance | null>(null)
  const [isListOpen, setIsListOpen] = useState(false)
  const [selectedChoice, choose] = useOwnValue(
    value,
    defaultValue ?? null,
    onValueChange,
  )
  let chosenLabel: ReactNode = null

  if (selectedChoice != null) {
    const search = { selectedChoice, optionKind, groupKind }
    chosenLabel = findChosenLabel(children, search)
  }

  const chosenWords = readPlainWords(chosenLabel)

  function closeList() {
    setIsListOpen(false)
  }

  function handleTriggerPress() {
    if (disabled) {
      return
    }

    setIsListOpen(true)
  }

  function openWithKeys(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (opensPanel(key) || key == ' ') {
      event.preventDefault()
      setIsListOpen(true)
    }
  }

  const share: NativeSelectShare = {
    isSelectDisabled: disabled,
    selectedChoice,
    choose,
    closeList,
  }

  const { place, look } = splitPlace(style)

  return (
    <Entrance preset={entrance} style={place}>
      <SharedNativeSelect value={share}>
        <View
          ref={anchorNode}
          collapsable={false}
          style={[anchorStyle, place != null && FILLS_THE_PLACE]}
        >
          <Pressable
            accessibilityLabel={nameWithChoice(spokenName, chosenWords)}
            accessibilityRole="combobox"
            aria-disabled={disabled}
            aria-expanded={isListOpen}
            disabled={disabled}
            style={[triggerStyle, look]}
            onKeyDown={openWithKeys}
            onPress={handleTriggerPress}
          >
            <PlainWords style={chosenStyle}>{chosenLabel}</PlainWords>
            {sign}
          </Pressable>
        </View>

        <FloatingPanel
          anchorRef={anchorNode}
          canShrink
          isAsWideAsAnchor
          isOpen={isListOpen}
          keys="list"
          label={spokenName}
          onClose={closeList}
          role="listbox"
          scrolls
        >
          {children}
        </FloatingPanel>
      </SharedNativeSelect>
    </Entrance>
  )
}

export function NativeSelectRow({
  value: choice,
  children,
  disabled = false,
  style,
  selectedStyle,
  wordsStyle,
}: NativeSelectRowProps) {
  const share = useContext(SharedNativeSelect)

  if (share == null) {
    throw new Error('NativeSelectOption must sit inside NativeSelect')
  }

  const isSelected = share.selectedChoice == choice

  function handleOptionPress() {
    share?.choose(choice)
    share?.closeList()
  }

  return (
    <PanelRow
      disabled={share.isSelectDisabled || disabled}
      isChosen={isSelected}
      onPress={handleOptionPress}
      role="option"
      style={[isSelected && selectedStyle, style]}
    >
      <PlainWords style={wordsStyle}>{children}</PlainWords>
    </PanelRow>
  )
}

function PlainWords({ children, style }: PlainWordsProps) {
  if (children == null) {
    return null
  }

  if (areOnlyWords(children)) {
    return <Text style={style}>{children}</Text>
  }

  return children
}

function isGroup(
  element: ReactElement,
  groupKind: ElementType,
): element is ReactElement<NativeSelectOptGroupProps> {
  return element.type == groupKind
}

function isOption(
  element: ReactElement,
  optionKind: ElementType,
): element is ReactElement<NativeSelectOptionProps> {
  return element.type == optionKind
}

// The words of the chosen option, also when it sits in a group.
function findChosenLabel(children: ReactNode, search: ChosenSearch): ReactNode {
  const childList = Children.toArray(children)

  function readListedChild(child: ReactNode): ReactNode {
    if (isValidElement(child) == false) {
      return null
    }

    if (isGroup(child, search.groupKind)) {
      return findChosenLabel(child.props.children, search)
    }

    if (
      isOption(child, search.optionKind) &&
      child.props.value == search.selectedChoice
    ) {
      return child.props.children
    }

    return null
  }

  const listedLabels = childList.map(readListedChild)
  const chosenLabel = listedLabels.find(function isPresent(listedLabel) {
    return listedLabel != null
  })

  return chosenLabel ?? null
}
