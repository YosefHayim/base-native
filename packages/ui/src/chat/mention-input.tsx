import { useId, useRef, useState } from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import { ArrowUpMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { isSendKey } from './chat-input'
import { MentionField, readTouchArea } from './mention-input-field'
import { PeopleList } from './mention-input-people'
import {
  addMention,
  applyTyping,
  findPeople,
  findSearch,
  listPieces,
  type Mention,
  type MentionChange,
  type MentionMessage,
  type MentionPerson,
  trimMessage,
} from './mention-input-rules'

export type { Mention, MentionMessage, MentionPerson }

interface MentionInputWords extends Pick<SharedWords, 'send'> {
  writeMessage: string
  messageField: string
  people: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    mentionInput: MentionInputWords
  }
}

const englishWords = {
  writeMessage: 'Write a message, @ for a person',
  // Only heard, with a screen reader.
  messageField: 'Message',
  people: 'People',
}

interface MentionInputProps {
  people: readonly MentionPerson[]
  value?: MentionMessage
  defaultValue?: MentionMessage
  onValueChange?: (message: MentionMessage) => void
  onSend?: (message: MentionMessage) => void
  side?: 'top' | 'bottom'
  maxLines?: number
  disabled?: boolean
  label?: string
  placeholder?: string
  words?: SomeWords<MentionInputWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function MentionInput({
  people,
  value,
  defaultValue = NOTHING_WRITTEN,
  onValueChange,
  onSend,
  side = 'top',
  maxLines = 6,
  disabled = false,
  label,
  placeholder,
  words: ownWords,
  style,
  entrance,
}: MentionInputProps) {
  const words = useWords('mentionInput', englishWords, {
    ...ownWords,
    messageField: label ?? ownWords?.messageField,
    writeMessage: placeholder ?? ownWords?.writeMessage,
  })
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const listId = useId()
  const frameRef = useRef<ViewInstance | null>(null)
  const fieldRef = useRef<TextInputInstance | null>(null)
  const [storedMessage, setStoredMessage] = useState(defaultValue)
  const [isFocused, setIsFocused] = useState(false)
  const [caret, setCaret] = useState(0)
  const [wantedCaret, setWantedCaret] = useState<number | null>(null)
  const [activePlace, setActivePlace] = useState(0)

  // The @ whose list was closed by the person stays closed.
  const [closedSearchStart, setClosedSearchStart] = useState(-1)

  const message = value ?? storedMessage
  const search = findSearch(message, caret)
  let foundPeople: readonly MentionPerson[] = []

  if (isFocused && search != null && search.start != closedSearchStart) {
    foundPeople = findPeople(people, search.words)
  }

  const activePerson = foundPeople[activePlace]
  const canSend = disabled == false && message.text.trim() != ''

  function changeMessage(nextMessage: MentionMessage) {
    setStoredMessage(nextMessage)
    onValueChange?.(nextMessage)
  }

  function takeChange(change: MentionChange) {
    changeMessage(change.message)
    setCaret(change.caret)
    setActivePlace(0)
  }

  function handleType(nextText: string) {
    const change = applyTyping(message, nextText)

    takeChange(change)
    setWantedCaret(null)

    // More was taken off than the field did by itself: a whole name.
    if (change.message.text != nextText) {
      setWantedCaret(change.caret)
    }

    if (nextText.includes('@') == false) {
      setClosedSearchStart(-1)
    }
  }

  function followCaret(nextCaret: number) {
    setCaret(nextCaret)
    setWantedCaret(null)
  }

  function choosePerson(person: MentionPerson) {
    if (search == null) {
      return
    }

    const change = addMention({ message, search, person })

    takeChange(change)
    setWantedCaret(change.caret)
  }

  function sendMessage() {
    if (canSend == false || onSend == null) {
      return
    }

    onSend(trimMessage(message))
    changeMessage(NOTHING_WRITTEN)
    setCaret(0)
    setWantedCaret(null)
  }

  function moveActive(step: number) {
    const nextPlace = activePlace + step + foundPeople.length

    setActivePlace(nextPlace % foundPeople.length)
  }

  function closeList() {
    setClosedSearchStart(search?.start ?? -1)
  }

  // Tells whether the list needed the key.
  function sendKeyToList(key: string, person: MentionPerson): boolean {
    switch (key) {
      case 'ArrowDown':
        moveActive(1)
        return true

      case 'ArrowUp':
        moveActive(-1)
        return true

      case 'Enter':
      case 'Tab':
        choosePerson(person)
        return true

      case 'Escape':
        closeList()
        return true

      default:
        return false
    }
  }

  // Only a browser hands over the keys before the field uses them.
  function handleKeyPress(event: TextInputKeyPressEvent) {
    if (Platform.OS != 'web') {
      return
    }

    const { key } = event.nativeEvent

    if (activePerson != null && sendKeyToList(key, activePerson)) {
      event.preventDefault()
      return
    }

    if (onSend != null && hasMouse() && isSendKey(event.nativeEvent)) {
      event.preventDefault()
      sendMessage()
    }
  }

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
  }

  function readRowId(personId: string) {
    return `${listId}-${personId}`
  }

  let activeRowId: string | undefined
  let spokenPerson = ''

  if (activePerson != null) {
    activeRowId = readRowId(activePerson.id)
    spokenPerson = `${words.people}: ${activePerson.name}`
  }

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <View
        ref={frameRef}
        style={[
          looks.panel,
          isFocused && activePerson == null && looks.ringed,
          disabled && looks.disabled,
        ]}
      >
        <MentionField
          activePersonId={activeRowId}
          caret={wantedCaret}
          disabled={disabled}
          fieldRef={fieldRef}
          label={words.messageField}
          maxLines={maxLines}
          message={message}
          onBlur={handleBlur}
          onCaretChange={followCaret}
          onChangeText={handleType}
          onFocus={handleFocus}
          onKeyPress={handleKeyPress}
          placeholder={words.writeMessage}
        />

        {onSend != null && (
          <Pressable
            accessibilityLabel={words.send}
            accessibilityRole="button"
            accessibilityState={{ disabled: canSend == false }}
            disabled={canSend == false}
            onPress={sendMessage}
            style={looks.touchArea}
          >
            <View style={[looks.send, canSend == false && looks.sendEmpty]}>
              <ArrowUpMark color={pickSendInk(canSend, design)} size={18} />
            </View>
          </Pressable>
        )}
      </View>

      {foundPeople.length > 0 && (
        <PeopleList
          activePlace={activePlace}
          fieldRef={fieldRef}
          frameRef={frameRef}
          label={words.people}
          onChoose={choosePerson}
          onClose={closeList}
          people={foundPeople}
          readRowId={readRowId}
          side={side}
        />
      )}

      <Announcement words={spokenPerson} />
    </Entrance>
  )
}

interface MentionTextProps {
  message: MentionMessage
  onPersonPress?: (personId: string) => void
  style?: StyleProp<TextStyle>
}

export function MentionText({
  message,
  onPersonPress,
  style,
}: MentionTextProps) {
  const looks = useLooks(describeLooks)

  return (
    <Text style={[looks.sentWords, style]}>
      {listPieces(message).map(function showPiece({ start, text, personId }) {
        if (personId == null) {
          return text
        }

        if (onPersonPress == null) {
          return (
            <Text key={start} style={looks.sentName}>
              {text}
            </Text>
          )
        }

        return (
          <Text
            accessibilityRole="link"
            key={start}
            onPress={function openPerson() {
              onPersonPress(personId)
            }}
            style={looks.sentName}
          >
            {text}
          </Text>
        )
      })}
    </Text>
  )
}

const NOTHING_WRITTEN: MentionMessage = { text: '', mentions: [] }
const PANEL_PADDING = 4

interface MediaHost {
  matchMedia: (query: string) => { matches: boolean }
}

function canAskMedia(host: object): host is MediaHost {
  return 'matchMedia' in host && typeof host.matchMedia == 'function'
}

// On a phone Enter starts a new line, and the arrow sends.
function hasMouse(): boolean {
  const host: object = globalThis

  if (canAskMedia(host) == false) {
    return false
  }

  return host.matchMedia('(hover: hover) and (pointer: fine)').matches
}

function pickSendInk(canSend: boolean, design: Design): string {
  if (canSend) {
    return design.primaryForeground
  }

  return design.mutedForeground
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
      zIndex: 1,
    },
    panel: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      padding: PANEL_PADDING,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    // Not over the open list, where the marked row shows what Enter takes.
    ringed: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    touchArea: {
      width: readTouchArea(design),
      height: readTouchArea(design),
      alignItems: 'center',
      justifyContent: 'center',
    },
    send: {
      width: design.controlHeight,
      height: design.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.controlHeight / 2,
      backgroundColor: design.primary,
    },
    sendEmpty: {
      backgroundColor: design.secondary,
    },
    sentWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    sentName: {
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)
