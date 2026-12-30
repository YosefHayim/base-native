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
  ScrollView,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import {
  readCardPlaces,
  ToastWindow,
  UNKNOWN_CARD,
} from '../feedback/toast-window'
import { SearchLine } from '../fields/search-line'
import { useWindowBackButton } from '../hooks/use-back-button'
import { useSharedWords } from '../hooks/use-words'
import { CloseIcon } from '../icons/single/close-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { useModalRoom } from './modal-room'
import { drawRowRing } from './panel-looks'
import { WindowBackdrop } from './window-backdrop'
import { focusWindow } from './window-focus'
import { WindowTop } from './window-top'

interface NotedCommand {
  commandId: string
  commandLabel: string
  isDisabled: boolean
  isChosen: boolean
}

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

interface CommandProps {
  children: ReactNode
  defaultQuery?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CommandDialogCloseProps {
  words: SomeWords<SharedWords> | undefined
  isShown: boolean
  onPress: () => void
}

interface CommandDialogProps {
  children: ReactNode
  description: string
  onOpenChange: (nextOpen: boolean) => void
  open: boolean
  showCloseButton?: boolean
  words?: SomeWords<SharedWords>
  style?: StyleProp<ViewStyle>
  title: string
}

interface CommandInputProps {
  disabled?: boolean
  placeholder?: string
  style?: StyleProp<TextStyle>
}

interface CommandListProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CommandEmptyProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface CommandGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CommandChoiceWordsProps {
  children: ReactNode
}

interface CommandChoiceFace {
  pressed: boolean
}

interface CommandItemProps {
  children: ReactNode
  disabled?: boolean
  selected?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  value: string
}

interface CommandShortcutProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface CommandSeparatorProps {
  style?: StyleProp<ViewStyle>
}

export function Command({
  children,
  defaultQuery = '',
  style,
  entrance,
}: CommandProps) {
  const styles = useStyles(createStyles)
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

  const commandStyle = [styles.command, style]

  return (
    // One box carries the look and the given style, so margins apply once.
    <Entrance preset={entrance} style={commandStyle}>
      <SharedCommand value={shared}>{children}</SharedCommand>
    </Entrance>
  )
}

function CommandDialogClose({
  isShown,
  onPress,
  words: passedWords,
}: CommandDialogCloseProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useSharedWords(passedWords)

  if (isShown == false) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel={words.close}
      accessibilityRole="button"
      style={styles.closeButton}
      onPress={onPress}
    >
      <CloseIcon color={design.mutedForeground} width={16} />
    </Pressable>
  )
}

export function CommandDialog({
  children,
  description,
  onOpenChange,
  open,
  showCloseButton = true,
  words: passedWords,
  style,
  title,
}: CommandDialogProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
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
          styles.dialogFill,
          {
            paddingTop: design.dialogGap + room.top,
            paddingBottom: design.dialogGap + room.bottom + room.keyboard,
          },
        ]}
      >
        <WindowBackdrop style={styles.scrim} onPress={handleClosePress} />

        <ToastWindow card={cardPlaces} isOpen={open}>
          <View
            accessibilityViewIsModal
            ref={focusWindow}
            style={[styles.dialogCard, style]}
            tabIndex={-1}
            onLayout={measureCard}
          >
            <View style={styles.dialogHeading}>
              <View style={styles.dialogCopy}>
                <Text accessibilityRole="header" style={styles.dialogTitle}>
                  {title}
                </Text>
                <Text style={styles.dialogDescription}>{description}</Text>
              </View>

              <CommandDialogClose
                isShown={showCloseButton}
                words={passedWords}
                onPress={handleClosePress}
              />
            </View>

            <WindowTop coversBars={room.coversBars}>
              <SharedStartsInField value={Platform.OS == 'web'}>
                <Command>{children}</Command>
              </SharedStartsInField>
            </WindowTop>
          </View>
        </ToastWindow>
      </View>
    </Modal>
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

export function CommandList({ children, style }: CommandListProps) {
  const styles = useStyles(createStyles)

  return (
    <ScrollView
      contentContainerStyle={styles.rows}
      keyboardShouldPersistTaps="handled"
      style={[styles.list, style]}
    >
      {children}
    </ScrollView>
  )
}

export function CommandEmpty({ children, style }: CommandEmptyProps) {
  const styles = useStyles(createStyles)
  const shared = useCommandShared()

  if (shouldShowCommandEmpty(shared.notedCommands, shared.query) == false) {
    return null
  }

  return <Text style={[styles.empty, style]}>{children}</Text>
}

export function CommandGroup({ children, style }: CommandGroupProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.group, style]}>{children}</View>
}

function CommandChoiceWords({ children }: CommandChoiceWordsProps) {
  const styles = useStyles(createStyles)

  if (typeof children == 'string') {
    return <Text style={styles.choiceWords}>{children}</Text>
  }

  return children
}

export function CommandItem({
  children,
  disabled = false,
  selected = false,
  onPress,
  style,
  value: commandLabel,
}: CommandItemProps) {
  const styles = useStyles(createStyles)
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
      return [styles.choice, styles.disabledPlate, style]
    }

    if (isHighlighted) {
      return [
        styles.choice,
        styles.choiceHighlighted,
        styles.choiceMarked,
        style,
      ]
    }

    if (pressed) {
      return [styles.choice, styles.choiceHighlighted, style]
    }

    return [styles.choice, style]
  }

  if (commandLabelContainsQuery(commandLabel, query) == false) {
    return null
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
      <CommandChoiceWords>{children}</CommandChoiceWords>
    </Pressable>
  )
}

export function CommandShortcut({ children, style }: CommandShortcutProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.shortcut, style]}>{children}</Text>
}

export function CommandSeparator({ style }: CommandSeparatorProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.separator, style]} />
}

const listMaxHeight = 300

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    command: {
      flexDirection: 'column',
      width: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      backgroundColor: design.background,
    },
    dialogFill: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: design.dialogGap,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    dialogCard: {
      width: '100%',
      maxWidth: design.dialogMaxWidth,
      gap: design.dialogGap,
      padding: design.dialogPadding,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.card,
      outlineWidth: 0,
    },
    dialogHeading: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: design.actionGap,
    },
    dialogCopy: {
      flexShrink: 1,
      gap: design.captionGap,
    },
    dialogTitle: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    dialogDescription: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    closeButton: {
      paddingHorizontal: design.actionGap,
      paddingVertical: design.captionGap,
    },
    disabledPlate: {
      opacity: design.disabledOpacity,
    },
    list: {
      maxHeight: listMaxHeight,
    },
    // Its corners and the corners of the rows in it turn around one middle.
    rows: {
      gap: design.captionGap,
      padding: design.captionGap,
    },
    empty: {
      paddingVertical: design.dialogGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      textAlign: 'center',
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    group: {
      gap: design.captionGap,
    },
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      minHeight: design.controlHeightSmall,
      paddingHorizontal: design.actionGap,
      borderRadius: design.radiusMedium,
    },
    choiceHighlighted: {
      backgroundColor: design.accent,
    },
    // The focus stays in the search field, so the browser draws no ring here.
    choiceMarked: {
      ...drawRowRing(design),
      outlineStyle: 'solid',
    },
    choiceWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    shortcut: {
      marginStart: 'auto',
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    separator: {
      height: 1,
      marginHorizontal: -design.captionGap,
      backgroundColor: design.border,
    },
  })

  return styles
}

function commandLabelContainsQuery(
  commandLabel: string,
  query: string,
): boolean {
  if (query == '') {
    return true
  }

  const foldedLabel = commandLabel.toLowerCase()
  const foldedQuery = query.toLowerCase()

  return foldedLabel.includes(foldedQuery)
}

function findNotedCommand(
  notedCommands: readonly NotedCommand[],
  commandId: string,
): NotedCommand | null {
  function sameCommand(existing: NotedCommand) {
    return existing.commandId == commandId
  }

  const found = notedCommands.find(sameCommand)

  if (found == null) {
    return null
  }

  return found
}

function dropNotedCommand(
  notedCommands: readonly NotedCommand[],
  commandId: string,
): readonly NotedCommand[] {
  function keepOther(existing: NotedCommand) {
    return existing.commandId != commandId
  }

  const kept = notedCommands.filter(keepOther)

  if (kept.length == notedCommands.length) {
    return notedCommands
  }

  return kept
}

function swapNotedCommand(
  notedCommands: readonly NotedCommand[],
  noted: NotedCommand,
): NotedCommand[] {
  function swapOne(existing: NotedCommand) {
    if (existing.commandId == noted.commandId) {
      return noted
    }

    return existing
  }

  return notedCommands.map(swapOne)
}

function replaceNotedCommand(
  notedCommands: readonly NotedCommand[],
  noted: NotedCommand,
): readonly NotedCommand[] {
  const previous = findNotedCommand(notedCommands, noted.commandId)

  if (previous == null) {
    return [...notedCommands, noted]
  }

  if (previous.commandLabel != noted.commandLabel) {
    return swapNotedCommand(notedCommands, noted)
  }

  const isSameDisabled = previous.isDisabled == noted.isDisabled

  const isSameChosen = previous.isChosen == noted.isChosen

  if (isSameDisabled && isSameChosen) {
    return notedCommands
  }

  return swapNotedCommand(notedCommands, noted)
}

function hasKeptCommand(
  notedCommands: readonly NotedCommand[],
  query: string,
): boolean {
  function keepNoted(noted: NotedCommand) {
    return commandLabelContainsQuery(noted.commandLabel, query)
  }

  const kept = notedCommands.filter(keepNoted)

  if (kept.length == 0) {
    return false
  }

  return true
}

function isHighlightCandidate(noted: NotedCommand, query: string): boolean {
  if (commandLabelContainsQuery(noted.commandLabel, query) == false) {
    return false
  }

  if (noted.isDisabled) {
    return false
  }

  return true
}

function readHighlightedCommandId(
  notedCommands: readonly NotedCommand[],
  query: string,
): string | null {
  function keepCandidate(noted: NotedCommand) {
    return isHighlightCandidate(noted, query)
  }

  function isChosenCandidate(noted: NotedCommand) {
    return noted.isChosen
  }

  const candidates = notedCommands.filter(keepCandidate)
  const chosenCandidate = candidates.find(isChosenCandidate)

  if (chosenCandidate != null) {
    return chosenCandidate.commandId
  }

  const firstCandidate = candidates[0]

  if (firstCandidate == null) {
    return null
  }

  return firstCandidate.commandId
}

function shouldShowCommandEmpty(
  notedCommands: readonly NotedCommand[],
  query: string,
): boolean {
  if (query == '') {
    return false
  }

  if (hasKeptCommand(notedCommands, query)) {
    return false
  }

  return true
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

prepareStyles(createStyles)
