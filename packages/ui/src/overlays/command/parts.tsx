// How a command list works. How it looks is in command.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  Modal,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import type { SharedWords, SomeWords } from '../../design/language'
import { useDesign } from '../../design/touchmade'
import {
  readCardPlaces,
  ToastWindow,
  UNKNOWN_CARD,
} from '../../feedback/toast/window'
import { SearchLine } from '../../fields/search-line'
import { useWindowBackButton } from '../../hooks/use-back-button'
import { useSharedWords } from '../../hooks/use-words'
import { CloseIcon } from '../../icons/single/close-glyph'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { useModalRoom } from '../use-modal-room'
import { WindowBackdrop } from '../window-backdrop'
import { focusWindow } from '../window-focus'
import { WindowTop } from '../window-top'
import { giveWay } from '../window-words'
import {
  commandLabelContainsQuery,
  dropNotedCommand,
  type NotedCommand,
  readHighlightedCommandId,
  replaceNotedCommand,
  shouldShowCommandEmpty,
} from './rules'

interface CommandWriters {
  forgetCommand: (commandId: string) => void
  noteCommand: (noted: NotedCommand) => void
  writeQuery: (nextQuery: string) => void
}

interface CommandShared {
  forgetCommand: (commandId: string) => void
  highlightedCommandId: string | null
  noteCommand: (noted: NotedCommand) => void
  notedCommands: readonly NotedCommand[]
  query: string
  writeQuery: (nextQuery: string) => void
}

interface CommandSetters {
  setNotedCommands: (nextNotedCommands: readonly NotedCommand[]) => void
  setQuery: (nextQuery: string) => void
}

export interface CommandProps {
  children: ReactNode
  defaultQuery?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface CommandDialogProps {
  children: ReactNode
  description: string
  onOpenChange: (nextOpen: boolean) => void
  open: boolean
  showCloseButton?: boolean
  words?: SomeWords<SharedWords>
  style?: StyleProp<ViewStyle>
  title: string
}

export interface CommandInputProps {
  disabled?: boolean
  placeholder?: string
  style?: StyleProp<TextStyle>
}

export interface CommandWordsProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export interface CommandBoxProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface CommandItemProps {
  children: ReactNode
  disabled?: boolean
  selected?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  value: string
}

interface CommandStateProps {
  children: ReactNode
  defaultQuery: string
}

interface CommandWindowProps {
  children: ReactNode
  // The title and what stands beside it, above the list.
  heading: ReactNode
  title: string
  open: boolean
  onOpenChange: (nextOpen: boolean) => void
  fillStyle: StyleProp<ViewStyle>
  // The room kept between the card and the edges of the screen.
  edgeRoom: number
  scrimStyle: StyleProp<ViewStyle>
  cardStyle: StyleProp<ViewStyle>
}

interface CommandCloserProps {
  words: SomeWords<SharedWords> | undefined
  onPress: () => void
  style: StyleProp<ViewStyle>
}

interface CommandChoiceProps extends CommandItemProps {
  wordsStyle: StyleProp<TextStyle>
  highlightedStyle: StyleProp<ViewStyle>
  // Added to the row that Enter would pick.
  markedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  // The look the app gives, which wins over the others.
  ownStyle: StyleProp<ViewStyle>
}

interface CommandChoiceFace {
  pressed: boolean
}

export function CommandState({ children, defaultQuery }: CommandStateProps) {
  const [query, setQuery] = useState(defaultQuery)
  const [notedCommands, setNotedCommands] = useState<readonly NotedCommand[]>(
    [],
  )

  function createWriters() {
    return createCommandWriters({ setNotedCommands, setQuery })
  }

  const [writers] = useState<CommandWriters>(createWriters)
  const highlightedCommandId = readHighlightedCommandId(notedCommands, query)

  const shared: CommandShared = {
    forgetCommand: writers.forgetCommand,
    highlightedCommandId,
    noteCommand: writers.noteCommand,
    notedCommands,
    query,
    writeQuery: writers.writeQuery,
  }

  return <SharedCommand value={shared}>{children}</SharedCommand>
}

export function CommandWindow({
  children,
  heading,
  title,
  open,
  onOpenChange,
  fillStyle,
  edgeRoom,
  scrimStyle,
  cardStyle,
}: CommandWindowProps) {
  const room = useModalRoom()
  const [cardPlaces, setCardPlaces] = useState(UNKNOWN_CARD)

  function measureCard(event: LayoutChangeEvent) {
    setCardPlaces(readCardPlaces(event))
  }

  function handleClosePress() {
    onOpenChange(false)
  }

  const goBack = useWindowBackButton(open, handleClosePress)

  return (
    <Modal
      accessibilityLabel={title}
      animationType="fade"
      navigationBarTranslucent={room.coversBars}
      statusBarTranslucent={room.coversBars}
      transparent
      visible={open}
      onRequestClose={goBack}
    >
      <View
        style={[
          fillStyle,
          {
            paddingTop: edgeRoom + room.top,
            paddingBottom: edgeRoom + room.bottom + room.keyboard,
          },
        ]}
      >
        <WindowBackdrop style={scrimStyle} onPress={handleClosePress} />

        <ToastWindow card={cardPlaces} isOpen={open}>
          <View
            accessibilityViewIsModal
            ref={focusWindow}
            style={[styles.noRing, giveWay, cardStyle]}
            tabIndex={-1}
            onLayout={measureCard}
          >
            {heading}

            <WindowTop coversBars={room.coversBars}>
              <SharedStartsInField value={Platform.OS == 'web'}>
                {children}
              </SharedStartsInField>
            </WindowTop>
          </View>
        </ToastWindow>
      </View>
    </Modal>
  )
}

export function CommandCloser({
  words: passedWords,
  onPress,
  style,
}: CommandCloserProps) {
  const design = useDesign()
  const words = useSharedWords(passedWords)

  return (
    <Pressable
      accessibilityLabel={words.close}
      accessibilityRole="button"
      style={style}
      onPress={onPress}
    >
      <CloseIcon color={design.mutedForeground} width={16} />
    </Pressable>
  )
}

export function CommandInput({
  disabled = false,
  placeholder = '',
  style,
}: CommandInputProps) {
  const shared = useCommandShared()
  const startsInField = useContext(SharedStartsInField)

  function handleQueryChange(nextQuery: string) {
    shared.writeQuery(nextQuery)
  }

  return (
    <SearchLine
      aria-disabled={disabled}
      autoFocus={startsInField}
      editable={disabled == false}
      placeholder={placeholder}
      style={style}
      value={shared.query}
      onChangeText={handleQueryChange}
    />
  )
}

// Shown only when the search leaves no command.
export function CommandNothingFound({ children, style }: CommandWordsProps) {
  const shared = useCommandShared()

  if (shouldShowCommandEmpty(shared.notedCommands, shared.query) == false) {
    return null
  }

  return <Text style={style}>{children}</Text>
}

export function CommandChoice({
  children,
  disabled = false,
  selected = false,
  onPress,
  style,
  value: commandLabel,
  wordsStyle,
  highlightedStyle,
  markedStyle,
  disabledStyle,
  ownStyle,
}: CommandChoiceProps) {
  const commandId = useId()
  const shared = useCommandShared()

  const forgetCommand = shared.forgetCommand
  const highlightedCommandId = shared.highlightedCommandId
  const noteCommand = shared.noteCommand
  const query = shared.query
  const isHighlighted = highlightedCommandId == commandId

  useEffect(
    function noteThisCommand() {
      noteCommand({
        commandId,
        commandLabel,
        isDisabled: disabled,
        isChosen: selected,
      })

      return function forgetThisCommand() {
        forgetCommand(commandId)
      }
    },
    [commandId, commandLabel, disabled, selected, forgetCommand, noteCommand],
  )

  function handleChoicePress() {
    if (disabled) {
      return
    }

    if (onPress == null) {
      return
    }

    onPress()
  }

  function pickChoiceLook({ pressed }: CommandChoiceFace) {
    if (disabled) {
      return [style, disabledStyle, ownStyle]
    }

    if (isHighlighted) {
      return [style, highlightedStyle, markedStyle, ownStyle]
    }

    if (pressed) {
      return [style, highlightedStyle, ownStyle]
    }

    return [style, ownStyle]
  }

  if (commandLabelContainsQuery(commandLabel, query) == false) {
    return null
  }

  let shownChildren = children

  if (typeof children == 'string') {
    shownChildren = <Text style={wordsStyle}>{children}</Text>
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={disabled}
      aria-selected={isHighlighted}
      disabled={disabled}
      style={pickChoiceLook}
      onPress={handleChoicePress}
    >
      {shownChildren}
    </Pressable>
  )
}

function createCommandWriters(setters: CommandSetters): CommandWriters {
  // Effects note one command at a time, so each reads the list so far.
  const notedCommandList: { current: readonly NotedCommand[] } = {
    current: [],
  }

  function writeQuery(nextQuery: string) {
    setters.setQuery(nextQuery)
  }

  function noteCommand(noted: NotedCommand) {
    const nextNotedCommands = replaceNotedCommand(
      notedCommandList.current,
      noted,
    )

    if (nextNotedCommands == notedCommandList.current) {
      return
    }

    notedCommandList.current = nextNotedCommands
    setters.setNotedCommands(nextNotedCommands)
  }

  function forgetCommand(commandId: string) {
    const nextNotedCommands = dropNotedCommand(
      notedCommandList.current,
      commandId,
    )

    if (nextNotedCommands == notedCommandList.current) {
      return
    }

    notedCommandList.current = nextNotedCommands
    setters.setNotedCommands(nextNotedCommands)
  }

  return {
    forgetCommand,
    noteCommand,
    writeQuery,
  }
}

function useCommandShared(): CommandShared {
  const shared = useContext(SharedCommand)

  if (shared == null) {
    throw new Error('Command parts must sit inside Command')
  }

  return shared
}

const SharedCommand = createContext<CommandShared | null>(null)

// In a window of its own a person types at once. On a phone the keyboard would
// cover the list, so there the field waits for a touch.
const SharedStartsInField = createContext(false)

const styles = StyleSheet.create({
  // The card takes the focus itself, so it shows no ring of its own.
  noRing: {
    outlineWidth: 0,
  },
})
