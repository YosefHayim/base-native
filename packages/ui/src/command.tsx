import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useState,
} from 'react'
import {
  Modal,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { Entrance, type EntrancePreset } from './entrance'
import { CloseMark, SearchMark } from './marks'
import { useModalRoom } from './modal-room'
import { Text, TextInput } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useWindowBackButton } from './use-back-button'
import { useSharedWords } from './use-words'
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
  isShown: boolean
  onPress: () => void
}

interface CommandDialogProps {
  children: ReactNode
  description: string
  onOpenChange: (nextOpen: boolean) => void
  open: boolean
  showCloseButton?: boolean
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
  const looks = useLooks(describeLooks)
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

  const commandStyle = [looks.command, style]

  return (
    // One box carries the look and the given style, so margins apply once.
    <Entrance preset={entrance} style={commandStyle}>
      <sharedCommand.Provider value={shared}>{children}</sharedCommand.Provider>
    </Entrance>
  )
}

function CommandDialogClose({ isShown, onPress }: CommandDialogCloseProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const words = useSharedWords()
  const isCloseHidden = isShown == false

  if (isCloseHidden) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel={words.close}
      accessibilityRole="button"
      style={looks.closeButton}
      onPress={onPress}
    >
      <CloseMark color={theme.mutedForeground} />
    </Pressable>
  )
}

export function CommandDialog({
  children,
  description,
  onOpenChange,
  open,
  showCloseButton = true,
  style,
  title,
}: CommandDialogProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const room = useModalRoom()

  function handleClosePress() {
    onOpenChange(false)
  }

  const goBack = useWindowBackButton(open, handleClosePress)

  return (
    <Modal
      animationType="fade"
      navigationBarTranslucent={room.coversBars}
      statusBarTranslucent={room.coversBars}
      transparent
      visible={open}
      onRequestClose={goBack}
    >
      <View
        style={[
          looks.dialogFill,
          {
            paddingTop: theme.dialogGap + room.top,
            paddingBottom: theme.dialogGap + room.bottom + room.keyboard,
          },
        ]}
      >
        <Pressable style={looks.scrim} onPress={handleClosePress} />

        <View accessibilityViewIsModal style={[looks.dialogCard, style]}>
          <View style={looks.dialogHeading}>
            <View style={looks.dialogCopy}>
              <Text accessibilityRole="header" style={looks.dialogTitle}>
                {title}
              </Text>
              <Text style={looks.dialogDescription}>{description}</Text>
            </View>

            <CommandDialogClose
              isShown={showCloseButton}
              onPress={handleClosePress}
            />
          </View>

          <WindowTop coversBars={room.coversBars}>
            <Command>{children}</Command>
          </WindowTop>
        </View>
      </View>
    </Modal>
  )
}

export function CommandInput({
  disabled = false,
  placeholder = '',
  style,
}: CommandInputProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const shared = useCommandShared()
  const isEditable = disabled == false
  const fieldLineLook = pickFieldLineLook(disabled, looks)

  function handleQueryChange(nextQuery: string) {
    shared.writeQuery(nextQuery)
  }

  return (
    <View style={fieldLineLook}>
      <SearchMark color={theme.mutedForeground} />

      <TextInput
        accessibilityState={{ disabled }}
        autoCapitalize="none"
        autoCorrect={false}
        editable={isEditable}
        placeholder={placeholder}
        placeholderTextColor={theme.mutedForeground}
        style={[looks.field, style]}
        value={shared.query}
        onChangeText={handleQueryChange}
      />
    </View>
  )
}

export function CommandList({ children, style }: CommandListProps) {
  const looks = useLooks(describeLooks)

  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={[looks.list, style]}>
      {children}
    </ScrollView>
  )
}

export function CommandEmpty({ children, style }: CommandEmptyProps) {
  const looks = useLooks(describeLooks)
  const shared = useCommandShared()
  const isEmptyShown = shouldShowCommandEmpty(
    shared.notedCommands,
    shared.query,
  )
  const isEmptyHidden = isEmptyShown == false

  if (isEmptyHidden) {
    return null
  }

  return <Text style={[looks.empty, style]}>{children}</Text>
}

export function CommandGroup({ children, style }: CommandGroupProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.group, style]}>{children}</View>
}

function CommandChoiceWords({ children }: CommandChoiceWordsProps) {
  const looks = useLooks(describeLooks)
  const isLabel = typeof children == 'string'

  if (isLabel) {
    return <Text style={looks.choiceWords}>{children}</Text>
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
  const looks = useLooks(describeLooks)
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
    const isDisabledChoice = disabled

    if (isDisabledChoice) {
      return
    }

    const isMissingSelect = onPress == null

    if (isMissingSelect) {
      return
    }

    onPress()
  }

  function pickChoiceLook({ pressed }: CommandChoiceFace) {
    const isDisabledChoice = disabled

    if (isDisabledChoice) {
      return [looks.choice, looks.disabledPlate, style]
    }

    const isCurrentChoice = isHighlighted

    if (isCurrentChoice) {
      return [looks.choice, looks.choiceHighlighted, style]
    }

    const isPressed = pressed

    if (isPressed) {
      return [looks.choice, looks.choiceHighlighted, style]
    }

    return [looks.choice, style]
  }

  const isKept = commandLabelContainsQuery(commandLabel, query)
  const isHidden = isKept == false

  if (isHidden) {
    return null
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected: isHighlighted }}
      disabled={disabled}
      style={pickChoiceLook}
      onPress={handleChoicePress}
    >
      <CommandChoiceWords>{children}</CommandChoiceWords>
    </Pressable>
  )
}

export function CommandShortcut({ children, style }: CommandShortcutProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.shortcut, style]}>{children}</Text>
}

export function CommandSeparator({ style }: CommandSeparatorProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.separator, style]} />
}

const HAIRLINE_WIDTH = 1

const listMaxHeight = 300
const fieldVerticalPadding = 0

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    command: {
      flexDirection: 'column',
      width: '100%',
      overflow: 'hidden',
      borderWidth: HAIRLINE_WIDTH,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.background,
    },
    dialogFill: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.dialogGap,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.scrim,
    },
    dialogCard: {
      width: '100%',
      maxWidth: theme.dialogMaxWidth,
      gap: theme.dialogGap,
      padding: theme.dialogPadding,
      borderWidth: HAIRLINE_WIDTH,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.card,
    },
    dialogHeading: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: theme.actionGap,
    },
    dialogCopy: {
      flexShrink: 1,
      gap: theme.captionGap,
    },
    dialogTitle: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    dialogDescription: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    closeButton: {
      paddingHorizontal: theme.actionGap,
      paddingVertical: theme.captionGap,
    },
    fieldLine: {
      flexDirection: 'row',
      alignItems: 'center',
      height: theme.controlHeight,
      gap: theme.actionGap,
      paddingHorizontal: theme.fieldPaddingHorizontal,
      borderBottomWidth: HAIRLINE_WIDTH,
      borderBottomColor: theme.border,
    },
    disabledPlate: {
      opacity: theme.disabledOpacity,
    },
    field: {
      flex: 1,
      paddingVertical: fieldVerticalPadding,
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    list: {
      maxHeight: listMaxHeight,
    },
    empty: {
      paddingVertical: theme.dialogGap,
      paddingHorizontal: theme.fieldPaddingHorizontal,
      textAlign: 'center',
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    group: {
      gap: theme.captionGap,
      padding: theme.captionGap,
    },
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      minHeight: theme.controlHeightSmall,
      paddingHorizontal: theme.actionGap,
      borderRadius: theme.radiusMedium,
    },
    choiceHighlighted: {
      backgroundColor: theme.accent,
    },
    choiceWords: {
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    shortcut: {
      marginStart: 'auto',
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    separator: {
      height: HAIRLINE_WIDTH,
      width: '100%',
      backgroundColor: theme.border,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function commandLabelContainsQuery(
  commandLabel: string,
  query: string,
): boolean {
  const isQueryEmpty = query == ''

  if (isQueryEmpty) {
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
  const isMissing = found == null

  if (isMissing) {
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
  const isSameLength = kept.length == notedCommands.length

  if (isSameLength) {
    return notedCommands
  }

  return kept
}

function swapNotedCommand(
  notedCommands: readonly NotedCommand[],
  noted: NotedCommand,
): NotedCommand[] {
  function swapOne(existing: NotedCommand) {
    const isSame = existing.commandId == noted.commandId

    if (isSame) {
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
  const isNew = previous == null

  if (isNew) {
    return [...notedCommands, noted]
  }

  const isSameLabel = previous.commandLabel == noted.commandLabel

  if (isSameLabel == false) {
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
  const isNoneKept = kept.length == 0

  if (isNoneKept) {
    return false
  }

  return true
}

function isHighlightCandidate(noted: NotedCommand, query: string): boolean {
  const isKept = commandLabelContainsQuery(noted.commandLabel, query)

  if (isKept == false) {
    return false
  }

  const isDisabledChoice = noted.isDisabled

  if (isDisabledChoice) {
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
  const isNone = firstCandidate == null

  if (isNone) {
    return null
  }

  return firstCandidate.commandId
}

function shouldShowCommandEmpty(
  notedCommands: readonly NotedCommand[],
  query: string,
): boolean {
  const isQueryEmpty = query == ''

  if (isQueryEmpty) {
    return false
  }

  const isAnyKept = hasKeptCommand(notedCommands, query)

  if (isAnyKept) {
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
    const isUnchanged = nextNotedCommands == notedCommandList.current

    if (isUnchanged) {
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
    const isUnchanged = nextNotedCommands == notedCommandList.current

    if (isUnchanged) {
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
  const shared = useContext(sharedCommand)
  const isMissingCommand = shared == null

  if (isMissingCommand) {
    throw new Error('Command parts must sit inside Command')
  }

  return shared
}

function pickFieldLineLook(disabled: boolean, looks: Looks) {
  const isFieldDisabled = disabled

  if (isFieldDisabled) {
    return [looks.fieldLine, looks.disabledPlate]
  }

  return looks.fieldLine
}

const sharedCommand = createContext<CommandShared | null>(null)

prepareLooks(describeLooks)
