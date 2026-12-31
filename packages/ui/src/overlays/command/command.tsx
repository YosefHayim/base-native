import { ScrollView, StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { drawRowRing } from '../panel-looks'
import { giveWay, giveWayFirst, WindowWords } from '../window-words'
import {
  type CommandBoxProps,
  CommandChoice,
  CommandCloser,
  type CommandDialogProps,
  type CommandItemProps,
  CommandNothingFound,
  type CommandProps,
  CommandState,
  CommandWindow,
  type CommandWordsProps,
} from './parts'

export { CommandInput } from './parts'

export function Command({
  children,
  defaultQuery = '',
  style,
  entrance,
}: CommandProps) {
  const styles = useStyles(createStyles)

  return (
    // One box carries the look and the given style, so margins apply once.
    <Entrance preset={entrance} style={[styles.command, style]}>
      <CommandState defaultQuery={defaultQuery}>{children}</CommandState>
    </Entrance>
  )
}

// A command list in a window of its own.
export function CommandDialog({
  children,
  description,
  onOpenChange,
  open,
  showCloseButton = true,
  words,
  style,
  title,
}: CommandDialogProps) {
  const styles = useStyles(createStyles)
  // The room kept between the card and the edges of the screen.
  const { padding } = styles.dialogFill

  function closeDialog() {
    onOpenChange(false)
  }

  const heading = (
    <View style={[giveWay, styles.dialogHeading]}>
      <WindowWords style={styles.dialogCopyRoom}>
        <View style={styles.dialogCopy}>
          <Text accessibilityRole="header" style={styles.dialogTitle}>
            {title}
          </Text>
          <Text style={styles.dialogDescription}>{description}</Text>
        </View>
      </WindowWords>

      {showCloseButton && (
        <CommandCloser
          words={words}
          style={styles.closeButton}
          onPress={closeDialog}
        />
      )}
    </View>
  )

  return (
    <CommandWindow
      heading={heading}
      title={title}
      open={open}
      onOpenChange={onOpenChange}
      fillStyle={styles.dialogFill}
      edgeRoom={padding}
      scrimStyle={styles.scrim}
      cardStyle={[styles.dialogCard, style]}
    >
      <Command style={giveWayFirst}>{children}</Command>
    </CommandWindow>
  )
}

export function CommandList({ children, style }: CommandBoxProps) {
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

export function CommandEmpty({ children, style }: CommandWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <CommandNothingFound style={[styles.empty, style]}>
      {children}
    </CommandNothingFound>
  )
}

export function CommandGroup({ children, style }: CommandBoxProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.group, style]}>{children}</View>
}

export function CommandItem({ style, ...settings }: CommandItemProps) {
  const styles = useStyles(createStyles)

  return (
    <CommandChoice
      {...settings}
      style={styles.choice}
      wordsStyle={styles.choiceWords}
      highlightedStyle={styles.choiceHighlighted}
      markedStyle={styles.choiceMarked}
      disabledStyle={styles.choiceDisabled}
      ownStyle={style}
    />
  )
}

export function CommandShortcut({ children, style }: CommandWordsProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.shortcut, style]}>{children}</Text>
}

export function CommandSeparator({ style }: Pick<CommandBoxProps, 'style'>) {
  const styles = useStyles(createStyles)

  return <View style={[styles.separator, style]} />
}

const LIST_MAX_HEIGHT = 300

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
    },
    dialogHeading: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: design.actionGap,
    },
    // Never higher than the heading, so long words scroll in it.
    dialogCopyRoom: {
      alignSelf: 'stretch',
    },
    dialogCopy: {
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
    list: {
      maxHeight: LIST_MAX_HEIGHT,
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
    choiceDisabled: {
      opacity: design.disabledOpacity,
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

prepareStyles(createStyles)
