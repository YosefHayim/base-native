// How a combobox works. How it looks is in combobox.tsx.
import {
  Children,
  createContext,
  type ElementType,
  isValidElement,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Platform,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextInputProps,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { nameWithChoice } from '../design/spoken-name'
import { useSpokenLabel } from '../fields/field-words'
import { useBackButton } from '../hooks/use-back-button'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from '../overlays/floating-panel'
import {
  PANEL_GAP,
  type PanelAlign,
  type PanelSide,
} from '../overlays/floating-panel-rules'
import { opensPanel } from '../overlays/panel-keys'
import { PanelRow, PanelWords } from '../overlays/panel-row'
import { areOnlyWords, readPlainWords } from '../words-and-labels/plain-words'
import { Text, TextInput } from '../words-and-labels/text'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    combobox: ComboboxWords
  }
}

interface ComboboxWords {
  showChoices: string
  clearChoice: string
  removeChoice: string
}

const englishWords = {
  // Only heard, with a screen reader.
  showChoices: 'Show choices',
  clearChoice: 'Clear',
  removeChoice: 'Remove',
}

export interface ComboboxProps {
  children: ReactNode
  value?: string | null
  onValueChange?: (picked: string | null) => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface ComboboxInputProps {
  // What a screen reader says. In a Field, its label is said by itself.
  label?: string
  words?: SomeWords<ComboboxWords>
  children?: ReactNode
  disabled?: boolean
  showTrigger?: boolean
  showClear?: boolean
  placeholder?: string
  style?: StyleProp<ViewStyle>
}

export interface ComboboxContentProps {
  children: ReactNode
  side?: PanelSide
  sideOffset?: number
  align?: PanelAlign
  alignOffset?: number
  style?: StyleProp<ViewStyle>
}

export interface ComboboxListProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface ComboboxItemProps {
  value: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface ComboboxGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface ComboboxLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export interface ComboboxCollectionProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface ComboboxEmptyProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export interface ComboboxSeparatorProps {
  style?: StyleProp<ViewStyle>
}

export interface ComboboxChipsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface ComboboxChipProps {
  children: ReactNode
  words?: SomeWords<ComboboxWords>
  showRemove?: boolean
  style?: StyleProp<ViewStyle>
}

export interface ComboboxChipsInputProps {
  label?: string
  placeholder?: string
  style?: StyleProp<TextStyle>
}

export interface ComboboxTriggerProps {
  // What a screen reader says before the choice. Nothing is shown.
  label?: string
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface ComboboxValueProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

interface ComboboxRootProps extends ComboboxProps {
  // ComboboxItem of combobox.tsx, to find the words of a value that is set.
  itemKind: ElementType
  anchorStyle: StyleProp<ViewStyle>
}

interface ComboboxMarkButtonProps {
  label: string
  isBlocked: boolean
  mark: ReactNode
  style: StyleProp<ViewStyle>
  onPress: () => void
}

interface ComboboxPanelProps extends ComboboxContentProps {
  rowsStyle: StyleProp<ViewStyle>
  underFieldStyle: StyleProp<ViewStyle>
}

interface ListUnderFieldProps {
  children: ReactNode
  surfaceStyle: StyleProp<ViewStyle>
  rowsStyle: StyleProp<ViewStyle>
}

interface ComboboxRowProps extends ComboboxItemProps {
  markStyle: StyleProp<ViewStyle>
  pickedWordsStyle: StyleProp<TextStyle>
  mark: ReactNode
}

interface ComboboxOpenerProps extends ComboboxTriggerProps {
  boxStyle: StyleProp<ViewStyle>
  blockedStyle: StyleProp<ViewStyle>
}

interface SlotWordsProps {
  children: ReactNode
  style: StyleProp<TextStyle>
}

interface KnownChoice {
  choice: string
  label: string
}

interface ComboboxShared {
  anchorRef: RefObject<ViewInstance | null>
  // Missing where only a button opens the list.
  inputRef: RefObject<TextInputInstance | null>
  openFromField: (cause: 'focus' | 'press') => void
  rememberListTouch: () => void
  changeOpen: (nextOpen: boolean) => void
  leaveField: () => void
  choose: (choice: string, label: string) => void
  clearPicked: () => void
  isFieldFocused: boolean
  isListEmpty: boolean
  isOpen: boolean
  isRowMarked: boolean
  tellRowMark: (isRowMarked: boolean) => void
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

const BLUR_AFTER_TOUCH_MILLISECONDS = 500

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const SharedCombobox = createContext<ComboboxShared | null>(null)

export function ComboboxRoot(props: ComboboxRootProps) {
  const anchorRef = useRef<ViewInstance | null>(null)
  const inputRef = useRef<TextInputInstance | null>(null)
  const listTouchedAt = useRef(0)
  const isControlled = Object.hasOwn(props, 'value')
  const isParentDisabled = props.disabled ?? false
  const [storedChoice, setStoredChoice] = useState<string | null>(null)
  const [storedLabel, setStoredLabel] = useState<string | null>(null)
  const [typedWords, setTypedWords] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [isRowMarked, setIsRowMarked] = useState(false)
  const [isFieldFocused, setIsFieldFocused] = useState(false)
  const [isFieldUntouched, setIsFieldUntouched] = useState(true)
  const [knownChoices, setKnownChoices] = useState<readonly KnownChoice[]>([])
  const pickedChoice = readPickedChoice(isControlled, props.value, storedChoice)
  const [followedChoice, setFollowedChoice] = useState(pickedChoice)
  const pickedLabel =
    searchPresetLabel(props.children, pickedChoice, props.itemKind) ??
    readPickedLabel({
      knownChoices,
      pickedChoice,
      storedChoice,
      storedLabel,
    })
  let untouchedLabel: string | null = null

  if (isFieldUntouched) {
    untouchedLabel = pickedLabel
  }

  // The app chose something else, which goes before what is typed so far.
  if (pickedChoice != followedChoice) {
    setFollowedChoice(pickedChoice)
    forgetTyped()
  }

  // The field then shows the choice, which is the app's when it passes one.
  function forgetTyped() {
    setTypedWords('')
    setIsFieldUntouched(true)
  }

  function rememberChoice(choice: string, label: string) {
    function keepKnown(previous: readonly KnownChoice[]) {
      function isSameChoice(known: KnownChoice) {
        return known.choice == choice
      }

      const already = previous.find(isSameChoice)

      if (already == null) {
        return [...previous, { choice, label }]
      }

      if (already.label == label) {
        return previous
      }

      function replaceLabel(known: KnownChoice) {
        if (known.choice != choice) {
          return known
        }

        return { choice, label }
      }

      return previous.map(replaceLabel)
    }

    setKnownChoices(keepKnown)
  }

  function changeOpen(nextOpen: boolean) {
    if (isParentDisabled) {
      return
    }

    // The keys work in the field, also when a button opened the list. On a
    // phone this would open the keyboard over it.
    if (nextOpen && Platform.OS == 'web') {
      inputRef.current?.focus()
    }

    setIsOpen(nextOpen)
  }

  // Android gives the focus to the next field when one loses it, which would
  // open the list of a field nobody pressed. There only a press opens it.
  function openFromField(cause: 'focus' | 'press') {
    setIsFieldFocused(true)

    if (Platform.OS == 'android' && cause == 'press') {
      changeOpen(true)
    }

    if (Platform.OS != 'android' && cause == 'focus') {
      changeOpen(true)
    }
  }

  function rememberListTouch() {
    listTouchedAt.current = Date.now()
  }

  // A press beside the list can take the focus without reaching anything of the
  // combobox. On a page that closes the keyboard first, a press in the list
  // takes the focus too, and the list has to stay for the next press.
  function leaveField() {
    setIsFieldFocused(false)

    if (Platform.OS != 'android') {
      return
    }

    const sinceListTouch = Date.now() - listTouchedAt.current

    if (sinceListTouch < BLUR_AFTER_TOUCH_MILLISECONDS) {
      return
    }

    setIsOpen(false)
  }

  function choose(choice: string, label: string) {
    if (isParentDisabled) {
      return
    }

    setStoredChoice(choice)
    setStoredLabel(label)
    forgetTyped()
    props.onValueChange?.(choice)
    setIsOpen(false)
  }

  function clearPicked() {
    if (isParentDisabled) {
      return
    }

    setStoredChoice(null)
    setStoredLabel(null)
    forgetTyped()
    props.onValueChange?.(null)
    setIsOpen(true)
  }

  function tellTyped(typed: string) {
    if (isParentDisabled) {
      return
    }

    setTypedWords(typed)
    setIsFieldUntouched(false)
    setIsOpen(true)
  }

  const shared: ComboboxShared = {
    anchorRef,
    inputRef,
    openFromField,
    rememberListTouch,
    changeOpen,
    leaveField,
    choose,
    clearPicked,
    isFieldFocused,
    isListEmpty: readIsListEmpty(knownChoices, typedWords),
    isOpen,
    isRowMarked,
    tellRowMark: setIsRowMarked,
    isParentDisabled,
    pickedChoice,
    pickedLabel,
    rememberChoice,
    tellTyped,
    typedWords,
    untouchedLabel,
  }

  return (
    <Entrance
      preset={props.entrance}
      style={[isOpen && styles.aboveNextField, props.style]}
    >
      <SharedCombobox value={shared}>
        <View collapsable={false} ref={anchorRef} style={props.anchorStyle}>
          {props.children}
        </View>
      </SharedCombobox>
    </Entrance>
  )
}

// What the field with its buttons needs to know.
export function useComboboxField({
  disabled = false,
  words: passedWords,
}: ComboboxInputProps) {
  const shared = useComboboxShared()
  const words = useWords('combobox', englishWords, passedWords)

  function toggleList() {
    shared.changeOpen(shared.isOpen == false)
  }

  return {
    words,
    isBlocked: shared.isParentDisabled || disabled,
    isOpen: shared.isOpen,
    // The marked row of an open list shows what Enter takes, so the field then
    // only has a darker arrow. Until a row is marked, the field has the ring.
    hasFocusRing: shared.isFieldFocused && shared.isRowMarked == false,
    toggleList,
    clearPicked: shared.clearPicked,
  }
}

// A field with chips has no arrow, so while a row has the mark its line is
// darker.
export function useComboboxChipsLook() {
  const { isFieldFocused, isRowMarked } = useComboboxShared()

  if (isFieldFocused == false) {
    return 'resting'
  }

  if (isRowMarked) {
    return 'row-marked'
  }

  return 'focused'
}

export function useComboboxChip(
  children: ReactNode,
  passedWords: SomeWords<ComboboxWords> | undefined,
) {
  const words = useWords('combobox', englishWords, passedWords)
  const shared = useComboboxShared()
  const chipWords = readPlainWords(children)

  return {
    isBlocked: shared.isParentDisabled,
    removeLabel:
      nameWithChoice(words.removeChoice, chipWords) ?? words.removeChoice,
    remove: shared.clearPicked,
  }
}

export function useComboboxIsOpen() {
  return useComboboxShared().isOpen
}

export function useComboboxIsListEmpty() {
  return useComboboxShared().isListEmpty
}

export function useComboboxPickedLabel() {
  return useComboboxShared().pickedLabel
}

export function useComboboxAnchor() {
  const [anchor] = useState({ current: 0 })

  return anchor
}

// The text field of ComboboxInput.
export function ComboboxQuery({
  label,
  disabled = false,
  placeholder = '',
  style,
}: ComboboxInputProps & { style: StyleProp<TextStyle> }) {
  const design = useDesign()
  const spokenLabel = useSpokenLabel(label)
  const { inputRef, ...shared } = useComboboxShared()
  const isBlocked = shared.isParentDisabled || disabled

  function handleFocus() {
    if (isBlocked) {
      return
    }

    shared.openFromField('focus')
  }

  function handlePress() {
    if (isBlocked) {
      return
    }

    shared.openFromField('press')
  }

  function openWithArrows({ nativeEvent }: TextInputKeyPressEvent) {
    if (opensPanel(nativeEvent.key)) {
      shared.changeOpen(true)
    }
  }

  return (
    <TextInput
      accessibilityLabel={spokenLabel}
      autoCapitalize="none"
      autoCorrect={false}
      editable={isBlocked == false}
      placeholder={placeholder}
      placeholderTextColor={design.mutedForeground}
      selectionColor={design.foreground}
      style={style}
      underlineColorAndroid={design.transparent}
      value={shared.untouchedLabel ?? shared.typedWords}
      {...pickListField(shared.isOpen)}
      ref={inputRef}
      onBlur={shared.leaveField}
      onChangeText={shared.tellTyped}
      onFocus={handleFocus}
      onKeyPress={openWithArrows}
      onPress={handlePress}
    />
  )
}

// The text field among the chips.
export function ComboboxChipsInputField({
  label,
  placeholder = '',
  style,
}: ComboboxChipsInputProps) {
  const design = useDesign()
  const spokenLabel = useSpokenLabel(label)
  const { inputRef, ...shared } = useComboboxShared()

  function handleFocus() {
    shared.openFromField('focus')
  }

  function handlePress() {
    shared.openFromField('press')
  }

  function openWithArrows({ nativeEvent }: TextInputKeyPressEvent) {
    if (opensPanel(nativeEvent.key)) {
      shared.changeOpen(true)
    }
  }

  return (
    <TextInput
      accessibilityLabel={spokenLabel}
      autoCapitalize="none"
      autoCorrect={false}
      editable={shared.isParentDisabled == false}
      placeholder={placeholder}
      placeholderTextColor={design.mutedForeground}
      selectionColor={design.foreground}
      style={style}
      underlineColorAndroid={design.transparent}
      value={shared.typedWords}
      {...pickListField(shared.isOpen)}
      ref={inputRef}
      onBlur={shared.leaveField}
      onChangeText={shared.tellTyped}
      onFocus={handleFocus}
      onKeyPress={openWithArrows}
      onPress={handlePress}
    />
  )
}

// A phone already says that it is a field to type in.
function pickListField(isOpen: boolean): TextInputProps {
  if (Platform.OS != 'web') {
    return {}
  }

  return { accessibilityRole: 'combobox', 'aria-expanded': isOpen }
}

export function ComboboxMarkButton({
  label,
  isBlocked,
  mark,
  style,
  onPress,
}: ComboboxMarkButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={isBlocked}
      disabled={isBlocked}
      style={style}
      onPress={onPress}
    >
      {mark}
    </Pressable>
  )
}

export function ComboboxPanel({
  children,
  side = 'bottom',
  sideOffset = PANEL_GAP,
  align = 'start',
  alignOffset = 0,
  style,
  rowsStyle,
  underFieldStyle,
}: ComboboxPanelProps) {
  const shared = useComboboxShared()

  if (Platform.OS == 'android') {
    return (
      <ListUnderField
        surfaceStyle={[underFieldStyle, style]}
        rowsStyle={rowsStyle}
      >
        {children}
      </ListUnderField>
    )
  }

  function closeList() {
    shared.changeOpen(false)
  }

  return (
    <FloatingPanel
      align={align}
      alignShift={alignOffset}
      anchorRef={shared.anchorRef}
      canShrink
      fieldRef={shared.inputRef}
      gap={sideOffset}
      isAsWideAsAnchor
      isOpen={shared.isOpen}
      isPageAlive
      keys="list"
      onClose={closeList}
      onRowMark={shared.tellRowMark}
      role="listbox"
      scrolls
      side={side}
      style={[rowsStyle, style]}
    >
      {children}
    </FloatingPanel>
  )
}

// Android cuts a floating list at the edges of the card or sheet around it, and
// a window of its own would close the keyboard. So the list takes its own room.
function ListUnderField({
  children,
  surfaceStyle,
  rowsStyle,
}: ListUnderFieldProps) {
  const { changeOpen, isOpen, rememberListTouch } = useComboboxShared()
  const { width, height } = useWindowDimensions()

  function closeList() {
    changeOpen(false)
  }

  useBackButton(isOpen, closeList)

  if (isOpen == false) {
    return null
  }

  const everythingAround = {
    top: -height,
    bottom: -height,
    left: -width,
    right: -width,
  }

  return (
    <>
      <Pressable
        accessible={false}
        style={[styles.besideList, everythingAround]}
        onPress={closeList}
      />

      <View style={surfaceStyle} onTouchEnd={rememberListTouch}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          style={styles.asTallAsItsRows}
        >
          <View style={rowsStyle}>{children}</View>
        </ScrollView>
      </View>
    </>
  )
}

export function ComboboxRow({
  value: choice,
  children,
  style,
  markStyle,
  pickedWordsStyle,
  mark,
}: ComboboxRowProps) {
  const shared = useComboboxShared()
  const label = readChoiceLabel(children, choice)
  const isPicked = shared.pickedChoice == choice

  function watchChoice() {
    shared.rememberChoice(choice, label)
  }

  useEffect(watchChoice)

  function handlePress() {
    shared.choose(choice, label)
  }

  if (readLabelStays(label, shared.typedWords) == false) {
    return null
  }

  return (
    <PanelRow
      disabled={shared.isParentDisabled}
      isChosen={isPicked}
      onPress={handlePress}
      role="option"
      style={style}
    >
      <View style={markStyle}>{isPicked && mark}</View>
      <PanelWords style={isPicked && pickedWordsStyle}>{children}</PanelWords>
    </PanelRow>
  )
}

export function ComboboxSlotWords({ children, style }: SlotWordsProps) {
  if (areOnlyWords(children)) {
    return <Text style={style}>{children}</Text>
  }

  return children
}

// The button that opens the list, where there is no field to type in.
export function ComboboxOpener({
  children,
  label,
  style,
  boxStyle,
  blockedStyle,
}: ComboboxOpenerProps) {
  const spokenLabel = useSpokenLabel(label)
  const shared = useComboboxShared()

  function handlePress() {
    shared.changeOpen(shared.isOpen == false)
  }

  return (
    <Pressable
      accessibilityLabel={nameWithChoice(spokenLabel, shared.pickedLabel)}
      accessibilityRole="button"
      aria-disabled={shared.isParentDisabled}
      aria-expanded={shared.isOpen}
      disabled={shared.isParentDisabled}
      style={[boxStyle, shared.isParentDisabled && blockedStyle, style]}
      onPress={handlePress}
    >
      {children}
    </Pressable>
  )
}

function useComboboxShared(): ComboboxShared {
  const shared = useContext(SharedCombobox)

  if (shared == null) {
    throw new Error('Combobox parts must sit inside Combobox')
  }

  return shared
}

function readPickedChoice(
  isControlled: boolean,
  passedChoice: string | null | undefined,
  storedChoice: string | null,
): string | null {
  if (isControlled == false) {
    return storedChoice
  }

  return passedChoice ?? null
}

function readKnownLabel(
  knownChoices: readonly KnownChoice[],
  pickedChoice: string,
): string | null {
  function isPicked(known: KnownChoice) {
    return known.choice == pickedChoice
  }

  const found = knownChoices.find(isPicked)

  if (found == null) {
    return null
  }

  return found.label
}

function readPickedLabel(parts: PickedLabelParts): string | null {
  const pickedChoice = parts.pickedChoice

  if (pickedChoice == null) {
    return null
  }

  const knownLabel = readKnownLabel(parts.knownChoices, pickedChoice)

  if (knownLabel != null) {
    return knownLabel
  }

  if (parts.storedChoice == parts.pickedChoice) {
    return parts.storedLabel
  }

  return null
}

function readLabelStays(label: string, typedWords: string): boolean {
  if (typedWords == '') {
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
  if (knownChoices.length == 0) {
    return false
  }

  function stays(known: KnownChoice) {
    return readLabelStays(known.label, typedWords)
  }

  const kept = knownChoices.filter(stays)

  return kept.length == 0
}

// The rows are not mounted until the list opens, so a value that was set
// from the start finds its words in the elements themselves.
export function searchPresetLabel(
  children: ReactNode,
  choice: string | null,
  itemKind: ElementType,
): string | null {
  for (const child of Children.toArray(children)) {
    if (isValidElement<LabelSearchProps>(child) == false) {
      continue
    }

    if (child.type == itemKind && child.props.value == choice) {
      return readChoiceLabel(child.props.children, child.props.value)
    }

    const nestedLabel = searchPresetLabel(
      child.props.children,
      choice,
      itemKind,
    )

    if (nestedLabel != null) {
      return nestedLabel
    }
  }

  return null
}

function readChoiceLabel(children: ReactNode, choice: string): string {
  return readPlainWords(children) ?? choice
}

const styles = StyleSheet.create({
  // On a phone the list is a part of the page, and the next field would be
  // drawn over it.
  aboveNextField: {
    zIndex: 1,
  },
  // Over the rest of the page, but under the field and its list.
  besideList: {
    position: 'absolute',
    zIndex: -1,
  },
  asTallAsItsRows: {
    flexGrow: 0,
  },
})
