// How a tags input works. How it looks is in tags-input.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useId,
  useRef,
  useState,
} from 'react'
import {
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { useDesign } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text, TextInput } from '../../words-and-labels/text/text'
import { englishTagsInputWords, type TagsInputWords } from './words'

export interface TagsInputProps {
  label: string
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (tags: readonly string[]) => void
  placeholder?: string
  maxTags?: number
  disabled?: boolean
  invalid?: boolean
  words?: SomeWords<TagsInputWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TagsBoxProps {
  settings: TagsInputProps
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface TagsFieldProps {
  style: StyleProp<ViewStyle>
  focusedStyle: StyleProp<ViewStyle>
  invalidStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

// A tag is marked when the next Backspace removes it, or when it was typed twice.
interface TagLooks {
  style: StyleProp<ViewStyle>
  markedStyle: StyleProp<ViewStyle>
  wordsStyle: StyleProp<TextStyle>
  markedWordsStyle: StyleProp<TextStyle>
  removeStyle: StyleProp<ViewStyle>
  removePressedStyle: StyleProp<ViewStyle>
  crossColor: string
  markedCrossColor: string
}

interface ChosenTagProps extends TagLooks {
  tag: string
  removeLabel: string
  isDisabled: boolean
  isMarked: boolean
  onRemove: (tag: string) => void
}

interface TypedTags {
  tags: readonly string[]
  typedText: string
  maxTags: number
}

interface AddedTags {
  tags: readonly string[]
  leftoverText: string
  doubledTag: string | null
  isOverLimit: boolean
}

interface BackspacePress {
  isRepeated: boolean
  millisecondsSinceLast: number
  isOnPhone: boolean
}

type TagsState = ReturnType<typeof useTagsState>

const NO_TAGS: readonly string[] = []
const TAG_SEPARATOR = ','
const CROSS_SIDE = 12
const CROSS_STROKE_WIDTH = 1.5
const REMOVE_TOUCH_MARGIN = 8
const HELD_KEY_MILLISECONDS = 300
const EMPTY_WORDS_WIDTH = 32
const LETTER_SHARE = 0.6

const SharedTags = createContext<TagsState | null>(null)

export function TagsBox({ settings, style, children }: TagsBoxProps) {
  const tagsInput = useTagsState(settings)
  let spokenWords = tagsInput.message

  if (tagsInput.selectedTag != null) {
    spokenWords = tagsInput.words.removeTag(tagsInput.selectedTag)
  }

  return (
    <Entrance preset={settings.entrance} style={style}>
      <SharedTags value={tagsInput}>{children}</SharedTags>
      <Announcement words={spokenWords} />
    </Entrance>
  )
}

export function TagsCaption({ style }: { style: StyleProp<TextStyle> }) {
  const { settings, labelId } = useTags()

  return (
    <Text nativeID={labelId} style={style}>
      {settings.label}
    </Text>
  )
}

// The box around the tags. A press on it goes on to the place to type.
export function TagsField({
  style,
  focusedStyle,
  invalidStyle,
  disabledStyle,
  children,
}: TagsFieldProps) {
  const tagsInput = useTags()
  const { disabled = false, invalid = false } = tagsInput.settings

  return (
    <Pressable
      accessible={false}
      disabled={disabled}
      onPress={tagsInput.focusField}
      style={[
        style,
        disabled && disabledStyle,
        tagsInput.isFocused && focusedStyle,
        invalid && invalidStyle,
      ]}
      tabIndex={-1}
    >
      {children}
    </Pressable>
  )
}

export function Tags(looks: TagLooks) {
  const tagsInput = useTags()

  return tagsInput.tags.map(function showTag(tag) {
    return (
      <ChosenTag
        {...looks}
        isDisabled={tagsInput.settings.disabled == true}
        isMarked={tag == tagsInput.selectedTag || tag == tagsInput.doubledTag}
        key={tag}
        removeLabel={tagsInput.words.removeTag(tag)}
        tag={tag}
        onRemove={tagsInput.handleRemovePress}
      />
    )
  })
}

export function TagsTyping({ style }: { style: StyleProp<TextStyle> }) {
  const { field, ...tagsInput } = useTags()
  const { settings, tags, typedText } = tagsInput
  const design = useDesign()
  const { disabled = false, invalid = false } = settings
  let placeholder = settings.placeholder ?? ''

  if (tags.length > 0) {
    placeholder = ''
  }

  // The place to type stays next to the last tag while the words fit there.
  const letterWidth = design.labelSize * LETTER_SHARE
  const wordsWidth = EMPTY_WORDS_WIDTH + typedText.length * letterWidth

  return (
    <TextInput
      ref={field}
      accessibilityLabel={settings.label}
      accessibilityLabelledBy={tagsInput.labelId}
      aria-disabled={disabled}
      aria-invalid={invalid}
      autoCapitalize="none"
      editable={disabled == false}
      placeholder={placeholder}
      placeholderTextColor={design.mutedForeground}
      returnKeyType="done"
      style={[style, { flexBasis: wordsWidth }]}
      submitBehavior="submit"
      value={typedText}
      onBlur={tagsInput.handleBlur}
      onChangeText={tagsInput.handleType}
      onFocus={tagsInput.handleFocus}
      onKeyPress={tagsInput.handleKeyPress}
      onSubmitEditing={tagsInput.handleSubmit}
    />
  )
}

export function TagsMessage({ style }: { style: StyleProp<TextStyle> }) {
  const { message } = useTags()

  if (message == '') {
    return null
  }

  return (
    <Text aria-hidden={true} style={style}>
      {message}
    </Text>
  )
}

export function addTypedTags({
  tags,
  typedText,
  maxTags,
}: TypedTags): AddedTags {
  const nextTags = [...tags]
  const tagsWithoutRoom: string[] = []
  let doubledTag: string | null = null

  for (const typedPart of typedText.split(TAG_SEPARATOR)) {
    const newTag = typedPart.trim()

    if (newTag == '') {
      continue
    }

    const sameTag = findSameTag(nextTags, newTag)

    if (sameTag != null) {
      doubledTag = sameTag
      continue
    }

    if (nextTags.length >= maxTags) {
      tagsWithoutRoom.push(newTag)
      continue
    }

    nextTags.push(newTag)
  }

  return {
    tags: nextTags,
    leftoverText: tagsWithoutRoom.join(`${TAG_SEPARATOR} `),
    doubledTag,
    isOverLimit: tagsWithoutRoom.length > 0,
  }
}

// Holding Backspace to clear a word must not go on to clear the tags. A phone
// doesn't say that a key is held, it only sends the key again very quickly.
export function isBackspaceHeld({
  isRepeated,
  millisecondsSinceLast,
  isOnPhone,
}: BackspacePress): boolean {
  if (isOnPhone) {
    return millisecondsSinceLast < HELD_KEY_MILLISECONDS
  }

  return isRepeated
}

function ChosenTag({
  tag,
  removeLabel,
  isDisabled,
  isMarked,
  onRemove,
  style,
  markedStyle,
  wordsStyle,
  markedWordsStyle,
  removeStyle,
  removePressedStyle,
  crossColor,
  markedCrossColor,
}: ChosenTagProps) {
  let shownCrossColor = crossColor

  if (isMarked) {
    shownCrossColor = markedCrossColor
  }

  function handleRemove() {
    onRemove(tag)
  }

  function pickRemoveLook({ pressed }: PressableStateCallbackType) {
    return [
      removeStyle,
      pressed && removePressedStyle,
      { outlineColor: shownCrossColor },
    ]
  }

  return (
    <View style={[style, isMarked && markedStyle]}>
      <Text
        numberOfLines={1}
        style={[wordsStyle, isMarked && markedWordsStyle]}
      >
        {tag}
      </Text>

      <Pressable
        accessibilityLabel={removeLabel}
        accessibilityRole="button"
        aria-disabled={isDisabled}
        disabled={isDisabled}
        hitSlop={REMOVE_TOUCH_MARGIN}
        onPress={handleRemove}
        style={pickRemoveLook}
      >
        <Svg height={CROSS_SIDE} viewBox="0 0 12 12" width={CROSS_SIDE}>
          <Path
            d="M3 3 L9 9 M9 3 L3 9"
            stroke={shownCrossColor}
            strokeLinecap="round"
            strokeWidth={CROSS_STROKE_WIDTH}
          />
        </Svg>
      </Pressable>
    </View>
  )
}

function useTags(): TagsState {
  const tagsInput = useContext(SharedTags)

  if (tagsInput == null) {
    throw new Error('Tags input parts must sit inside TagsBox')
  }

  return tagsInput
}

function useTagsState(settings: TagsInputProps) {
  const {
    value,
    defaultValue = NO_TAGS,
    onValueChange,
    maxTags = Number.POSITIVE_INFINITY,
  } = settings
  const words = useWords('tagsInput', englishTagsInputWords, settings.words)
  const labelId = useId()
  const field = useRef<TextInputInstance>(null)
  const lastBackspaceAt = useRef(0)
  const [tags, changeTags] = useOwnValue(value, defaultValue, onValueChange)
  const [typedText, setTypedText] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [isLastTagSelected, setIsLastTagSelected] = useState(false)
  const [doubledTag, setDoubledTag] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  const lastTag = tags.at(-1)
  let selectedTag: string | null = null

  if (isLastTagSelected && lastTag != null) {
    selectedTag = lastTag
  }

  function clearNotes() {
    setIsLastTagSelected(false)
    setDoubledTag(null)
    setMessage('')
  }

  function addTags(textToAdd: string) {
    const added = addTypedTags({ tags, typedText: textToAdd, maxTags })

    clearNotes()
    setTypedText(added.leftoverText)

    if (added.tags.length > tags.length) {
      changeTags(added.tags)
    }

    if (added.doubledTag != null) {
      setDoubledTag(added.doubledTag)
      setMessage(words.alreadyOnList(added.doubledTag))
    }

    if (added.isOverLimit) {
      setMessage(words.listIsFull)
    }
  }

  function removeTag(removedTag: string) {
    const keptTags = tags.filter(function isKept(tag) {
      return tag != removedTag
    })

    clearNotes()
    changeTags(keptTags)
  }

  function focusField() {
    field.current?.focus()
  }

  function handleRemovePress(removedTag: string) {
    removeTag(removedTag)

    // The pressed button is gone now, so a keyboard needs a new place to go on.
    if (Platform.OS == 'web') {
      focusField()
    }
  }

  function handleType(nextText: string) {
    if (nextText.includes(TAG_SEPARATOR)) {
      addTags(nextText)
      return
    }

    clearNotes()
    setTypedText(nextText)
  }

  function handleKeyPress(event: TextInputKeyPressEvent) {
    if (event.nativeEvent.key != 'Backspace') {
      return
    }

    const isHeld = isBackspaceHeld({
      isRepeated: isRepeatedKey(event.nativeEvent),
      millisecondsSinceLast: event.timeStamp - lastBackspaceAt.current,
      isOnPhone: Platform.OS != 'web',
    })

    lastBackspaceAt.current = event.timeStamp

    if (typedText != '' || lastTag == null || isHeld) {
      return
    }

    if (isLastTagSelected) {
      removeTag(lastTag)
      return
    }

    clearNotes()
    setIsLastTagSelected(true)
  }

  function handleSubmit() {
    addTags(typedText)
  }

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
    setIsLastTagSelected(false)

    // Somebody who types a last tag and goes on to "Save" means to keep it.
    if (typedText != '') {
      addTags(typedText)
    }
  }

  return {
    settings,
    words,
    labelId,
    field,
    tags,
    typedText,
    isFocused,
    selectedTag,
    doubledTag,
    message,
    focusField,
    handleRemovePress,
    handleType,
    handleKeyPress,
    handleSubmit,
    handleFocus,
    handleBlur,
  }
}

function findSameTag(
  tags: readonly string[],
  newTag: string,
): string | undefined {
  return tags.find(function isSameWord(tag) {
    return tag.toLowerCase() == newTag.toLowerCase()
  })
}

function isRepeatedKey(keyPress: object): boolean {
  return 'repeat' in keyPress && keyPress.repeat == true
}
