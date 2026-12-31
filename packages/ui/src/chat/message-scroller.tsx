import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { ArrowDownIcon } from '../icons/single/arrow-down-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { splitPlace } from '../motion/style-places'
import type { PlacedMessage } from '../screens/conversation-lines'
import {
  MessageScrollerListBox,
  type MessageScrollerListProps,
} from './message-scroller-list-parts'
import {
  type MessageScrollerButtonProps,
  MessageScrollerPress,
  MessageScrollerViewportBox,
} from './message-scroller-parts'

export {
  MessageScrollerItem,
  MessageScrollerProvider,
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
} from './message-scroller-parts'

interface MessageScrollerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface MessageScrollerViewportProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MessageScrollerContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MessageScroller({
  children,
  style,
  entrance,
}: MessageScrollerProps) {
  const styles = useStyles(createStyles)

  const { place, look } = splitPlace([styles.scroller, style])

  return (
    <Entrance preset={entrance} style={place}>
      <View style={look}>{children}</View>
    </Entrance>
  )
}

export function MessageScrollerViewport({
  children,
  style,
}: MessageScrollerViewportProps) {
  const styles = useStyles(createStyles)

  return (
    <MessageScrollerViewportBox style={[styles.viewport, style]}>
      {children}
    </MessageScrollerViewportBox>
  )
}

export function MessageScrollerContent({
  children,
  style,
}: MessageScrollerContentProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.column, style]}>{children}</View>
}

// For chats of any length: only the messages near the screen are drawn. It
// stands in place of the viewport, the content and the items.
export function MessageScrollerList<Message extends PlacedMessage>({
  style,
  ...settings
}: MessageScrollerListProps<Message>) {
  const styles = useStyles(createStyles)

  return (
    <MessageScrollerListBox
      {...settings}
      gapStyle={styles.gapAbove}
      style={[styles.viewport, style]}
    />
  )
}

// An arrow to the newest message, or with direction "start" to the first one.
export function MessageScrollerButton(settings: MessageScrollerButtonProps) {
  const styles = useStyles(createStyles)

  return (
    <MessageScrollerPress
      {...settings}
      arrow={<ArrowDownIcon width={16} />}
      buttonStyle={styles.button}
      endPlaceStyle={styles.buttonEnd}
      pressedStyle={styles.pressed}
      startPlaceStyle={styles.buttonStart}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    scroller: {
      flexDirection: 'column',
      overflow: 'hidden',
    },
    viewport: {
      flexGrow: 1,
      flexShrink: 1,
      // Basis 0 stops the scroll view from growing with the lines.
      flexBasis: 0,
    },
    column: {
      flexDirection: 'column',
      gap: design.dialogGap,
    },
    // Between two messages of MessageScrollerList.
    gapAbove: {
      paddingTop: design.dialogGap,
    },
    button: {
      alignItems: 'center',
      justifyContent: 'center',
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      borderRadius: design.controlHeightSmall,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    pressed: {
      backgroundColor: design.secondary,
    },
    buttonStart: {
      position: 'absolute',
      top: design.dialogGap,
      start: 0,
      end: 0,
      alignItems: 'center',
    },
    buttonEnd: {
      position: 'absolute',
      bottom: design.dialogGap,
      start: 0,
      end: 0,
      alignItems: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
