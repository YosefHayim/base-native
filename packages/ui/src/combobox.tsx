import {
  Children,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { CheckMark } from './check-mark'
import { Entrance, type EntrancePreset } from './entrance'
import { ChevronDownMark, CloseMark } from './marks'
import { nameWithChoice } from './spoken-name'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

type ComboboxSide = 'top' | 'bottom' | 'left' | 'right'
type ComboboxAlign = 'start' | 'center' | 'end'

interface KnownChoice {
  choice: string
  label: string
}

interface ComboboxShared {
  changeOpen: (nextOpen: boolean) => void
  choose: (choice: string, label: string) => void
  clearPicked: () => void
  isListEmpty: boolean
  isOpen: boolean
  isParentDisabled: boolean
  pickedChoice: string | null
  pickedLabel: string | null
  rememberChoice: (choice: string, label: string) => void
  tellTyped: (typed: string) => void
  typedWords: string
  untouchedLabel: string | null
}

interface LabelSearchProps {
  value?: string
  children?: ReactNode
}

interface PickedLabelParts {
  knownChoices: readonly KnownChoice[]
  pickedChoice: string | null
  storedChoice: string | null
  storedLabel: string | null
}

interface SlotWordsProps {
  children: ReactNode
  style: StyleProp<TextStyle>
}

interface ChoiceMarkProps {
  isPicked: boolean
}

interface ComboboxMarkButtonProps {
  label: string
  isBlocked: boolean
  isShown: boolean
  mark: ReactNode
  onPress: () => void
}

interface ComboboxProps {
  children: ReactNode
  value?: string | null
  onValueChange?: (picked: string | null) => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ComboboxInputProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  openLabel?: string
  clearLabel?: string
  children?: ReactNode
  disabled?: boolean
  showTrigger?: boolean
  showClear?: boolean
  placeholder?: string
  style?: StyleProp<ViewStyle>
}

interface ComboboxContentProps {
  children: ReactNode
  side?: ComboboxSide
  sideOffset?: number
  align?: ComboboxAlign
  alignOffset?: number
  style?: StyleProp<ViewStyle>
}

interface ComboboxListProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ComboboxItemProps {
  value: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ComboboxGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ComboboxLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface ComboboxCollectionProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ComboboxEmptyProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface ComboboxSeparatorProps {
  style?: StyleProp<ViewStyle>
}

interface ComboboxChipsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ComboboxChipProps {
  children: ReactNode
  removeLabel?: string
  showRemove?: boolean
  style?: StyleProp<ViewStyle>
}

interface ComboboxChipsInputProps {
  label?: string
  placeholder?: string
  style?: StyleProp<TextStyle>
}

interface ComboboxTriggerProps {
  // What a screen reader says before the choice. Nothing is shown.
  label?: string
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ComboboxValueProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

function SlotWords({ children, style }: SlotWordsProps) {
  const words = readWords(children)
  const isWords = words != null

  if (isWords) {
    return <Text style={style}>{words}</Text>
  }

  return children
}

function ChoiceMark({ isPicked }: ChoiceMarkProps) {
  const isHidden = isPicked == false

  if (isHidden) {
    return null
  }

  return <CheckMark />
}

function ComboboxMarkButton({
  label,
  isBlocked,
  isShown,
  mark,
  onPress,
}: ComboboxMarkButtonProps) {
  const looks = useLooks(describeLooks)
  const isHidden = isShown == false

  if (isHidden) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isBlocked }}
      disabled={isBlocked}
      style={looks.markButton}
      onPress={onPress}
    >
      {mark}
    </Pressable>
  )
}

export function Combobox(props: ComboboxProps) {
  const looks = useLooks(describeLooks)
  const entrance = props.entrance ?? 'rise'
  const isControlled = Object.hasOwn(props, 'value')
  const isParentDisabled = props.disabled ?? false
  const [storedChoice, setStoredChoice] = useState<string | null>(null)
  const [storedLabel, setStoredLabel] = useState<string | null>(null)
  const [typedWords, setTypedWords] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [isFieldUntouched, setIsFieldUntouched] = useState(true)
  const [knownChoices, setKnownChoices] = useState<readonly KnownChoice[]>([])
  const pickedChoice = readPickedChoice(isControlled, props.value, storedChoice)
  const pickedLabel = readPickedLabel({
    knownChoices,
    pickedChoice,
    storedChoice,
    storedLabel,
  })
  const isListEmpty = readIsListEmpty(knownChoices, typedWords)
  let untouchedLabel: string | null = null

  if (isFieldUntouched) {
    untouchedLabel = findPresetLabel(props.children, pickedChoice)
  }

  function rememberChoice(choice: string, label: string) {
    function keepKnown(previous: readonly KnownChoice[]) {
      function isSameChoice(known: KnownChoice) {
        return known.choice == choice
      }

      const already = previous.find(isSameChoice)
      const isMissing = already == null

      if (isMissing) {
        return [...previous, { choice, label }]
      }

      const isSameLabel = already.label == label

      if (isSameLabel) {
        return previous
      }

      function replaceLabel(known: KnownChoice) {
        const isOther = known.choice != choice

        if (isOther) {
          return known
        }

        return { choice, label }
      }

      return previous.map(replaceLabel)
    }

    setKnownChoices(keepKnown)
  }

  function changeOpen(nextOpen: boolean) {
    const isBlocked = isParentDisabled

    if (isBlocked) {
      return
    }

    setIsOpen(nextOpen)
  }

  function choose(choice: string, label: string) {
    const isBlocked = isParentDisabled

    if (isBlocked) {
      return
    }

    setStoredChoice(choice)
    setStoredLabel(label)
    setTypedWords(label)
    setIsFieldUntouched(false)
    publishPicked(props.onValueChange, choice)
    setIsOpen(false)
  }

  function clearPicked() {
    const isBlocked = isParentDisabled

    if (isBlocked) {
      return
    }

    setStoredChoice(null)
    setStoredLabel(null)
    setTypedWords('')
    setIsFieldUntouched(false)
    publishPicked(props.onValueChange, null)
    setIsOpen(true)
  }

  function tellTyped(typed: string) {
    const isBlocked = isParentDisabled

    if (isBlocked) {
      return
    }

    setTypedWords(typed)
    setIsFieldUntouched(false)
    setIsOpen(true)
  }

  const shared: ComboboxShared = {
    changeOpen,
    choose,
    clearPicked,
    isListEmpty,
    isOpen,
    isParentDisabled,
    pickedChoice,
    pickedLabel,
    rememberChoice,
    tellTyped,
    typedWords,
    untouchedLabel,
  }

  return (
    <Entrance preset={entrance} style={props.style}>
      <sharedCombobox.Provider value={shared}>
        <View style={looks.anchor}>{props.children}</View>
      </sharedCombobox.Provider>
    </Entrance>
  )
}

export function ComboboxInput({
  label,
  openLabel = 'Show choices',
  clearLabel = 'Clear',
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  placeholder,
  style,
}: ComboboxInputProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const shared = useComboboxShared()
  const isBlocked = readIsBlocked(shared.isParentDisabled, disabled)
  const isEditable = isBlocked == false
  const blockedLook = pickBlockedLook(isBlocked, looks)
  const hint = readHint(placeholder)
  const buttonEndLook = pickButtonEndLook(showTrigger || showClear, looks)

  function handleTypedChangeEvent(typed: string) {
    shared.tellTyped(typed)
  }

  function handleFieldFocusEvent() {
    const isFocusBlocked = isBlocked

    if (isFocusBlocked) {
      return
    }

    shared.changeOpen(true)
  }

  function handleTriggerPressEvent() {
    const willOpen = shared.isOpen == false

    shared.changeOpen(willOpen)
  }

  function handleClearPressEvent() {
    shared.clearPicked()
  }

  return (
    <View style={[looks.field, buttonEndLook, blockedLook, style]}>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        editable={isEditable}
        placeholder={hint}
        placeholderTextColor={theme.mutedForeground}
        selectionColor={theme.foreground}
        style={looks.query}
        underlineColorAndroid={theme.transparent}
        value={shared.untouchedLabel ?? shared.typedWords}
        onChangeText={handleTypedChangeEvent}
        onFocus={handleFieldFocusEvent}
      />

      {children}

      <ComboboxMarkButton
        isBlocked={isBlocked}
        isShown={showTrigger}
        label={openLabel}
        mark={<ChevronDownMark color={theme.mutedForeground} />}
        onPress={handleTriggerPressEvent}
      />

      <ComboboxMarkButton
        isBlocked={isBlocked}
        isShown={showClear}
        label={clearLabel}
        mark={<CloseMark color={theme.mutedForeground} />}
        onPress={handleClearPressEvent}
      />
    </View>
  )
}

export function ComboboxContent({
  children,
  side = 'bottom',
  sideOffset = defaultSideOffset,
  align = 'start',
  alignOffset = defaultAlignOffset,
  style,
}: ComboboxContentProps) {
  const looks = useLooks(describeLooks)
  const shared = useComboboxShared()
  const isClosed = shared.isOpen == false

  if (isClosed) {
    return null
  }

  const sideGap = readSideGap(side, sideOffset)
  const alignShift = readAlignShift(align, alignOffset)

  return (
    <View style={[looks.panel, sideGap, alignShift, style]}>{children}</View>
  )
}

export function ComboboxList({ children, style }: ComboboxListProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View>{children}</View>
  }

  return <View style={style}>{children}</View>
}

export function ComboboxItem({
  value: choice,
  children,
  style,
}: ComboboxItemProps) {
  const looks = useLooks(describeLooks)
  const shared = useComboboxShared()
  const label = readChoiceLabel(children, choice)
  const isKept = readLabelStays(label, shared.typedWords)
  const isPicked = shared.pickedChoice == choice
  const blockedLook = pickBlockedLook(shared.isParentDisabled, looks)

  function watchChoice() {
    shared.rememberChoice(choice, label)
  }

  useEffect(watchChoice)

  function handleChoicePressEvent() {
    const isBlocked = shared.isParentDisabled

    if (isBlocked) {
      return
    }

    shared.choose(choice, label)
  }

  const isHidden = isKept == false

  if (isHidden) {
    return null
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{
        disabled: shared.isParentDisabled,
        selected: isPicked,
      }}
      disabled={shared.isParentDisabled}
      style={[looks.choice, blockedLook, style]}
      onPress={handleChoicePressEvent}
    >
      <SlotWords style={looks.choiceWords}>{children}</SlotWords>
      <ChoiceMark isPicked={isPicked} />
    </Pressable>
  )
}

export function ComboboxGroup({ children, style }: ComboboxGroupProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View>{children}</View>
  }

  return <View style={style}>{children}</View>
}

export function ComboboxLabel({ children, style }: ComboboxLabelProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.groupLabel, style]}>{children}</Text>
}

export function ComboboxCollection({
  children,
  style,
}: ComboboxCollectionProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return children
  }

  return <View style={style}>{children}</View>
}

export function ComboboxEmpty({ children, style }: ComboboxEmptyProps) {
  const looks = useLooks(describeLooks)
  const shared = useComboboxShared()
  const isSomethingKept = shared.isListEmpty == false

  if (isSomethingKept) {
    return null
  }

  return <Text style={[looks.empty, style]}>{children}</Text>
}

export function ComboboxSeparator({ style }: ComboboxSeparatorProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.rule, style]} />
}

export function ComboboxChips({ children, style }: ComboboxChipsProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.chips, style]}>{children}</View>
}

export function ComboboxChip({
  children,
  removeLabel = 'Remove',
  showRemove = true,
  style,
}: ComboboxChipProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const shared = useComboboxShared()

  function handleRemovePressEvent() {
    shared.clearPicked()
  }

  return (
    <View style={[looks.chip, style]}>
      <SlotWords style={looks.chipWords}>{children}</SlotWords>

      <ComboboxMarkButton
        isBlocked={shared.isParentDisabled}
        isShown={showRemove}
        label={nameWithChoice(removeLabel, children) ?? removeLabel}
        mark={<CloseMark color={theme.mutedForeground} />}
        onPress={handleRemovePressEvent}
      />
    </View>
  )
}

export function ComboboxChipsInput({
  label,
  placeholder,
  style,
}: ComboboxChipsInputProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const shared = useComboboxShared()
  const isEditable = shared.isParentDisabled == false
  const hint = readHint(placeholder)

  function handleTypedChangeEvent(typed: string) {
    shared.tellTyped(typed)
  }

  function handleFieldFocusEvent() {
    const isBlocked = shared.isParentDisabled

    if (isBlocked) {
      return
    }

    shared.changeOpen(true)
  }

  return (
    <TextInput
      accessibilityLabel={label}
      autoCapitalize="none"
      autoCorrect={false}
      editable={isEditable}
      placeholder={hint}
      placeholderTextColor={theme.mutedForeground}
      selectionColor={theme.foreground}
      style={[looks.chipsQuery, style]}
      underlineColorAndroid={theme.transparent}
      value={shared.typedWords}
      onChangeText={handleTypedChangeEvent}
      onFocus={handleFieldFocusEvent}
    />
  )
}

export function ComboboxTrigger({
  children,
  label,
  style,
}: ComboboxTriggerProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const shared = useComboboxShared()
  const blockedLook = pickBlockedLook(shared.isParentDisabled, looks)

  function handleTriggerPressEvent() {
    const willOpen = shared.isOpen == false

    shared.changeOpen(willOpen)
  }

  return (
    <Pressable
      accessibilityLabel={nameWithChoice(label, shared.pickedLabel)}
      accessibilityRole="button"
      accessibilityState={{
        disabled: shared.isParentDisabled,
        expanded: shared.isOpen,
      }}
      disabled={shared.isParentDisabled}
      style={[looks.field, blockedLook, style]}
      onPress={handleTriggerPressEvent}
    >
      {children}
      <ChevronDownMark color={theme.mutedForeground} />
    </Pressable>
  )
}

export function ComboboxValue({ children, style }: ComboboxValueProps) {
  const looks = useLooks(describeLooks)
  const shared = useComboboxShared()
  const isNothingPicked = shared.pickedLabel == null

  if (isNothingPicked) {
    return <Text style={[looks.hintWords, style]}>{children}</Text>
  }

  return <Text style={[looks.pickedWords, style]}>{shared.pickedLabel}</Text>
}
const FIELD_CHROME = 0
const FILL_FLEX = 1
const HAIRLINE_WIDTH = 1
const CHEVRON_SIZE = 16

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    anchor: {
      alignSelf: 'stretch',
      gap: theme.captionGap,
    },
    field: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      minHeight: theme.controlHeight,
      borderWidth: HAIRLINE_WIDTH,
      borderColor: theme.input,
      borderRadius: theme.radiusMedium,
      paddingHorizontal: theme.fieldPaddingHorizontal,
      backgroundColor: theme.background,
    },
    // The mark button is wider than its icon, so the field gives that room back
    // and the chevron lines up with the other closed fields.
    fieldEndingInButton: {
      paddingRight:
        theme.fieldPaddingHorizontal -
        (theme.controlHeightExtraSmall - CHEVRON_SIZE) / 2,
    },
    query: {
      flexGrow: FILL_FLEX,
      flexShrink: FILL_FLEX,
      margin: FIELD_CHROME,
      padding: FIELD_CHROME,
      outlineWidth: FIELD_CHROME,
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    disabled: {
      opacity: theme.disabledOpacity,
    },
    markButton: {
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: theme.controlHeightExtraSmall,
      minHeight: theme.controlHeightExtraSmall,
    },
    panel: {
      alignSelf: 'stretch',
      backgroundColor: theme.background,
      borderWidth: HAIRLINE_WIDTH,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      padding: theme.captionGap,
    },
    groupLabel: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      paddingHorizontal: theme.actionGap,
      paddingVertical: theme.captionGap,
    },
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.actionGap,
      minHeight: theme.controlHeightSmall,
      paddingHorizontal: theme.actionGap,
    },
    choiceWords: {
      color: theme.foreground,
      flexShrink: FILL_FLEX,
      fontSize: theme.labelSize,
    },
    empty: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      paddingVertical: theme.actionGap,
      textAlign: 'center',
    },
    rule: {
      height: HAIRLINE_WIDTH,
      backgroundColor: theme.border,
    },
    chips: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
      minHeight: theme.controlHeight,
      borderWidth: HAIRLINE_WIDTH,
      borderColor: theme.input,
      borderRadius: theme.radiusMedium,
      paddingHorizontal: theme.fieldPaddingHorizontal,
      paddingVertical: theme.captionGap,
      backgroundColor: theme.background,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.captionGap,
      minHeight: theme.controlHeightExtraSmall,
      borderRadius: theme.radiusMedium,
      paddingHorizontal: theme.actionGap,
      backgroundColor: theme.secondary,
    },
    chipWords: {
      color: theme.secondaryForeground,
      fontSize: theme.labelSize,
    },
    chipsQuery: {
      flexGrow: FILL_FLEX,
      flexShrink: FILL_FLEX,
      minWidth: theme.controlHeightLarge,
      margin: FIELD_CHROME,
      padding: FIELD_CHROME,
      outlineWidth: FIELD_CHROME,
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    pickedWords: {
      color: theme.foreground,
      flexGrow: FILL_FLEX,
      flexShrink: FILL_FLEX,
      fontSize: theme.labelSize,
    },
    hintWords: {
      color: theme.mutedForeground,
      flexGrow: FILL_FLEX,
      flexShrink: FILL_FLEX,
      fontSize: theme.labelSize,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function readPickedChoice(
  isControlled: boolean,
  passedChoice: string | null | undefined,
  storedChoice: string | null,
): string | null {
  const isUncontrolled = isControlled == false

  if (isUncontrolled) {
    return storedChoice
  }

  const isCleared = passedChoice == null

  if (isCleared) {
    return null
  }

  return passedChoice
}

function readKnownLabel(
  knownChoices: readonly KnownChoice[],
  pickedChoice: string,
): string | null {
  function isPicked(known: KnownChoice) {
    return known.choice == pickedChoice
  }

  const found = knownChoices.find(isPicked)
  const isMissing = found == null

  if (isMissing) {
    return null
  }

  return found.label
}

function readPickedLabel(parts: PickedLabelParts): string | null {
  const pickedChoice = parts.pickedChoice
  const isNothingPicked = pickedChoice == null

  if (isNothingPicked) {
    return null
  }

  const knownLabel = readKnownLabel(parts.knownChoices, pickedChoice)
  const isKnown = knownLabel != null

  if (isKnown) {
    return knownLabel
  }

  const isStoredCurrent = parts.storedChoice == parts.pickedChoice

  if (isStoredCurrent) {
    return parts.storedLabel
  }

  return null
}

function readLabelStays(label: string, typedWords: string): boolean {
  const isTypedBlank = typedWords == ''

  if (isTypedBlank) {
    return true
  }

  const foldedLabel = label.toLowerCase()
  const foldedTyped = typedWords.toLowerCase()

  return foldedLabel.includes(foldedTyped)
}

function readIsListEmpty(
  knownChoices: readonly KnownChoice[],
  typedWords: string,
): boolean {
  const isNoneKnown = knownChoices.length == 0

  if (isNoneKnown) {
    return false
  }

  function stays(known: KnownChoice) {
    return readLabelStays(known.label, typedWords)
  }

  const kept = knownChoices.filter(stays)
  const isNoneKept = kept.length == 0

  return isNoneKept
}

function readWords(children: ReactNode): string | null {
  const isWords = typeof children == 'string'

  if (isWords) {
    return children
  }

  return null
}

// The rows are not mounted until the list opens, so a value that was set
// from the start finds its words in the elements themselves.
export function findPresetLabel(
  children: ReactNode,
  choice: string | null,
): string | null {
  for (const child of Children.toArray(children)) {
    if (isValidElement<LabelSearchProps>(child) == false) {
      continue
    }

    if (child.type == ComboboxItem && child.props.value == choice) {
      return readChoiceLabel(child.props.children, child.props.value)
    }

    const nestedLabel = findPresetLabel(child.props.children, choice)

    if (nestedLabel != null) {
      return nestedLabel
    }
  }

  return null
}

function readChoiceLabel(children: ReactNode, choice: string): string {
  const words = readWords(children)
  const isMissing = words == null

  if (isMissing) {
    return choice
  }

  return words
}

function readHint(hint: string | undefined): string {
  const isMissing = hint == null

  if (isMissing) {
    return ''
  }

  return hint
}

function readIsBlocked(
  isParentDisabled: boolean,
  isSelfDisabled: boolean,
): boolean {
  const isBlockedByParent = isParentDisabled

  if (isBlockedByParent) {
    return true
  }

  return isSelfDisabled
}

function publishPicked(
  tellPicked: ((picked: string | null) => void) | undefined,
  picked: string | null,
) {
  const isMissingTell = tellPicked == null

  if (isMissingTell) {
    return
  }

  tellPicked(picked)
}

function pickBlockedLook(isBlocked: boolean, looks: Looks) {
  const isLookBlocked = isBlocked

  if (isLookBlocked) {
    return looks.disabled
  }

  return null
}

function pickButtonEndLook(endsInButton: boolean, looks: Looks) {
  if (endsInButton) {
    return looks.fieldEndingInButton
  }

  return null
}

function readSideGap(side: ComboboxSide, sideOffset: number): ViewStyle {
  switch (side) {
    case 'bottom':
      return { marginTop: sideOffset }

    case 'top':
      return { marginBottom: sideOffset }

    case 'left':
      return { marginRight: sideOffset }

    case 'right':
      return { marginLeft: sideOffset }
  }
}

function readAlignShift(align: ComboboxAlign, alignOffset: number): ViewStyle {
  switch (align) {
    case 'start':
      return { marginLeft: alignOffset }

    case 'center':
      return { marginHorizontal: alignOffset }

    case 'end':
      return { marginRight: alignOffset }
  }
}

function useComboboxShared(): ComboboxShared {
  const shared = useContext(sharedCombobox)
  const isMissingCombobox = shared == null

  if (isMissingCombobox) {
    throw new Error('Combobox parts must sit inside Combobox')
  }

  return shared
}

export function useComboboxAnchor() {
  const anchorStartsAt = 0
  const [anchor] = useState({ current: anchorStartsAt })

  return anchor
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedCombobox = createContext<ComboboxShared | null>(null)

const defaultSideOffset = 6
const defaultAlignOffset = 0

prepareLooks(describeLooks)
