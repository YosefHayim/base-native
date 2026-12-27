import { useId, useRef, useState } from 'react'
import {
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Announcement } from './announcement'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Text, TextInput } from './text'
import { useWords } from './use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    tagsInput: TagsInputWords
  }
}

interface TagsInputWords {
  alreadyOnList: (tag: string) => string
  listIsFull: string
  removeTag: (tag: string) => string
}

const englishWords = {
  alreadyOnList(tag: string) {
    return `“${tag}” is already on the list.`
  },
  listIsFull: 'The list is full. Remove one to add another.',
  // Only heard, with a screen reader.
  removeTag(tag: string) {
    return `Remove ${tag}`
  },
}

interface TagsInputProps {
  label: string
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (tags: readonly string[]) => void
  placeholder?: string
  maxTags?: number
  disabled?: boolean
  invalid?: boolean
  doubleMessage?: (tag: string) => string
  limitMessage?: string
  removeLabel?: (tag: string) => string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ChosenTagProps {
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

interface FieldState {
  isDisabled: boolean
  isFocused: boolean
  isInvalid: boolean
}

interface BackspacePress {
  isRepeated: boolean
  millisecondsSinceLast: number
  isOnPhone: boolean
}

interface SpokenWords {
  message: string
  selectedTag: string | null
  removeLabel: (tag: string) => string
}

export function TagsInput({
  label,
  value,
  defaultValue = NO_TAGS,
  onValueChange,
  placeholder = '',
  maxTags = Number.POSITIVE_INFINITY,
  disabled = false,
  invalid = false,
  doubleMessage,
  limitMessage,
  removeLabel,
  style,
  entrance,
}: TagsInputProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const words = useWords('tagsInput', englishWords, {
    alreadyOnList: doubleMessage,
    listIsFull: limitMessage,
    removeTag: removeLabel,
  })
  const labelId = useId()
  const field = useRef<TextInputInstance>(null)
  const lastBackspaceAt = useRef(0)
  const [storedTags, setStoredTags] = useState(defaultValue)
  const [typedText, setTypedText] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [isLastTagSelected, setIsLastTagSelected] = useState(false)
  const [doubledTag, setDoubledTag] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  const tags = value ?? storedTags
  const lastTag = tags.at(-1)
  const selectedTag = pickSelectedTag(isLastTagSelected, lastTag)

  function changeTags(nextTags: readonly string[]) {
    setStoredTags(nextTags)
    onValueChange?.(nextTags)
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

  function focusField() {
    field.current?.focus()
  }

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <Text nativeID={labelId} style={looks.caption}>
        {label}
      </Text>

      <Pressable
        accessible={false}
        disabled={disabled}
        onPress={focusField}
        style={pickFieldLook(
          { isDisabled: disabled, isFocused, isInvalid: invalid },
          looks,
        )}
        tabIndex={-1}
      >
        {tags.map(function showTag(tag) {
          return (
            <ChosenTag
              isDisabled={disabled}
              isMarked={tag == selectedTag || tag == doubledTag}
              key={tag}
              removeLabel={words.removeTag(tag)}
              tag={tag}
              onRemove={handleRemovePress}
            />
          )
        })}

        <TextInput
          ref={field}
          accessibilityLabel={label}
          accessibilityLabelledBy={labelId}
          accessibilityState={{ disabled }}
          aria-invalid={invalid}
          autoCapitalize="none"
          editable={disabled == false}
          placeholder={pickPlaceholder(tags, placeholder)}
          placeholderTextColor={design.mutedForeground}
          returnKeyType="done"
          style={[
            looks.words,
            { flexBasis: readWordsWidth(typedText, design) },
          ]}
          submitBehavior="submit"
          value={typedText}
          onBlur={handleBlur}
          onChangeText={handleType}
          onFocus={handleFocus}
          onKeyPress={handleKeyPress}
          onSubmitEditing={handleSubmit}
        />
      </Pressable>

      {message != '' && (
        <Text aria-hidden={true} style={looks.message}>
          {message}
        </Text>
      )}

      <Announcement
        words={pickSpokenWords({
          message,
          selectedTag,
          removeLabel: words.removeTag,
        })}
      />
    </Entrance>
  )
}

function ChosenTag({
  tag,
  removeLabel,
  isDisabled,
  isMarked,
  onRemove,
}: ChosenTagProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const tagLook: ViewStyle[] = [looks.tag]
  const wordsLook: TextStyle[] = [looks.tagWords]
  let crossColor = design.mutedForeground

  if (isMarked) {
    tagLook.push(looks.markedTag)
    wordsLook.push(looks.markedTagWords)
    crossColor = design.primaryForeground
  }

  function handleRemove() {
    onRemove(tag)
  }

  function pickRemoveLook({ pressed }: PressableStateCallbackType) {
    if (pressed) {
      return [looks.remove, looks.removePressed]
    }

    return looks.remove
  }

  return (
    <View style={tagLook}>
      <Text numberOfLines={1} style={wordsLook}>
        {tag}
      </Text>

      <Pressable
        accessibilityLabel={removeLabel}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled }}
        disabled={isDisabled}
        hitSlop={REMOVE_TOUCH_MARGIN}
        onPress={handleRemove}
        style={pickRemoveLook}
      >
        <Svg height={CROSS_SIDE} viewBox="0 0 12 12" width={CROSS_SIDE}>
          <Path
            d="M3 3 L9 9 M9 3 L3 9"
            stroke={crossColor}
            strokeLinecap="round"
            strokeWidth={CROSS_STROKE_WIDTH}
          />
        </Svg>
      </Pressable>
    </View>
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

function findSameTag(
  tags: readonly string[],
  newTag: string,
): string | undefined {
  return tags.find(function isSameWord(tag) {
    return tag.toLowerCase() == newTag.toLowerCase()
  })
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

function isRepeatedKey(keyPress: object): boolean {
  return 'repeat' in keyPress && keyPress.repeat == true
}

function pickSelectedTag(
  isLastTagSelected: boolean,
  lastTag: string | undefined,
): string | null {
  if (isLastTagSelected && lastTag != null) {
    return lastTag
  }

  return null
}

function pickPlaceholder(tags: readonly string[], placeholder: string): string {
  if (tags.length > 0) {
    return ''
  }

  return placeholder
}

// The place to type stays next to the last tag while the words fit there.
function readWordsWidth(typedText: string, design: Design): number {
  const letterWidth = design.labelSize * LETTER_SHARE

  return EMPTY_WORDS_WIDTH + typedText.length * letterWidth
}

function pickSpokenWords({
  message,
  selectedTag,
  removeLabel,
}: SpokenWords): string {
  if (selectedTag != null) {
    return removeLabel(selectedTag)
  }

  return message
}

const NO_TAGS: readonly string[] = []
const TAG_SEPARATOR = ','
const FIELD_INSET = 4
const BORDER_WIDTH = 1
const CROSS_SIDE = 12
const CROSS_STROKE_WIDTH = 1.5
const REMOVE_TOUCH_MARGIN = 8
const HELD_KEY_MILLISECONDS = 300
const EMPTY_WORDS_WIDTH = 32
const LETTER_SHARE = 0.6

function describeLooks(design: Design) {
  const tagHeight = design.controlHeight - (FIELD_INSET + BORDER_WIDTH) * 2
  const tagCorner = Math.max(design.radiusMedium - FIELD_INSET, 0)

  const looks = StyleSheet.create({
    frame: {
      width: '100%',
    },
    caption: {
      marginBottom: design.captionGap,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    field: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: FIELD_INSET,
      minHeight: design.controlHeight,
      padding: FIELD_INSET,
      borderWidth: BORDER_WIDTH,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    fieldFocused: {
      borderColor: design.ring,
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 0,
          blurRadius: 0,
          spreadDistance: design.focusRingWidth,
          color: design.focusRing,
        },
      ],
    },
    fieldInvalid: {
      borderColor: design.destructive,
    },
    fieldDisabled: {
      opacity: design.disabledOpacity,
    },
    words: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      height: tagHeight,
      paddingVertical: 0,
      paddingHorizontal: design.fieldPaddingHorizontal - FIELD_INSET,
      color: design.foreground,
      fontSize: design.labelSize,
      // The ring around the whole field replaces the browser's own outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    tag: {
      flexDirection: 'row',
      alignItems: 'center',
      maxWidth: '100%',
      height: tagHeight,
      paddingStart: design.buttonPaddingExtraSmall,
      borderRadius: tagCorner,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    markedTag: {
      backgroundColor: design.primary,
    },
    tagWords: {
      flexShrink: 1,
      color: design.secondaryForeground,
      fontSize: design.labelSize,
    },
    markedTagWords: {
      color: design.primaryForeground,
    },
    remove: {
      alignItems: 'center',
      justifyContent: 'center',
      width: tagHeight,
      height: tagHeight,
      borderRadius: tagCorner,
    },
    removePressed: {
      backgroundColor: design.secondaryPressed,
    },
    message: {
      marginTop: design.captionGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickFieldLook(
  { isDisabled, isFocused, isInvalid }: FieldState,
  looks: Looks,
) {
  const fieldLook: ViewStyle[] = [looks.field]

  if (isDisabled) {
    fieldLook.push(looks.fieldDisabled)
  }

  if (isFocused) {
    fieldLook.push(looks.fieldFocused)
  }

  if (isInvalid) {
    fieldLook.push(looks.fieldInvalid)
  }

  return fieldLook
}

prepareLooks(describeLooks)
