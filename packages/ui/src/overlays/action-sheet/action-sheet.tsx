import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { drawInsideRing } from '../design/inside-ring'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  ActionSheetCancelRow,
  ActionSheetDock,
  ActionSheetHeadingTitle,
  ActionSheetOverlay,
  ActionSheetRow,
  type ActionSheetVariant,
} from './action-sheet-parts'
import { giveWay, WindowWords } from './window-words'

export type {
  ActionSheetPress,
  ActionSheetPressDecision,
  ActionSheetVariant,
} from './action-sheet-parts'
export {
  ActionSheet,
  ActionSheetTrigger,
  pickActionSheetPress,
} from './action-sheet-parts'

interface ActionSheetPanelProps {
  children: ReactNode
  docked?: boolean
  style?: StyleProp<ViewStyle>
}

interface ActionSheetGroupProps {
  children: ReactNode
  title?: string
  description?: string
  style?: StyleProp<ViewStyle>
}

interface ActionSheetChoiceProps {
  label: string
  variant?: ActionSheetVariant
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface ActionSheetCancelProps {
  label: string
  style?: StyleProp<ViewStyle>
}

export function ActionSheetPanel({
  children,
  docked = false,
  style,
}: ActionSheetPanelProps) {
  const styles = useStyles(createStyles)
  const sliding = {
    maskStyle: styles.mask,
    panelStyle: styles.panel,
    ownStyle: style,
    motionMilliseconds: MOTION_MILLISECONDS,
    travel: PANEL_TRAVEL,
  }

  if (docked) {
    return (
      <ActionSheetDock {...sliding} style={styles.dockedFrame}>
        {children}
      </ActionSheetDock>
    )
  }

  return (
    <ActionSheetOverlay {...sliding} style={styles.overlayFrame}>
      {children}
    </ActionSheetOverlay>
  )
}

export function ActionSheetGroup({
  children,
  title,
  description,
  style,
}: ActionSheetGroupProps) {
  const styles = useStyles(createStyles)
  const hasHeading = title != null || description != null

  return (
    <View style={[giveWay, styles.group, style]}>
      <WindowWords>
        {hasHeading && (
          <View style={styles.heading}>
            <ActionSheetHeadingTitle
              title={title ?? null}
              style={styles.headingTitle}
            />
            {description != null && (
              <Text style={styles.headingDescription}>{description}</Text>
            )}
          </View>
        )}
        {children}
      </WindowWords>
    </View>
  )
}

export function ActionSheetChoice({
  label,
  variant = 'default',
  disabled = false,
  onPress,
  style,
}: ActionSheetChoiceProps) {
  const styles = useStyles(createStyles)

  return (
    <ActionSheetRow
      disabled={disabled}
      onPress={onPress}
      style={styles.choice}
      disabledStyle={styles.choiceDisabled}
      pressedStyle={styles.pressedPlate}
      ownStyle={style}
    >
      <Text
        style={[
          styles.choiceLabel,
          variant == 'destructive' && styles.destructiveLabel,
        ]}
      >
        {label}
      </Text>
      <View style={styles.choiceLine} />
    </ActionSheetRow>
  )
}

export function ActionSheetCancel({ label, style }: ActionSheetCancelProps) {
  const styles = useStyles(createStyles)

  return (
    <ActionSheetCancelRow
      style={styles.cancel}
      pressedStyle={styles.pressedPlate}
      ownStyle={style}
    >
      <Text style={styles.cancelLabel}>{label}</Text>
    </ActionSheetCancelRow>
  )
}

const MOTION_MILLISECONDS = 200
// How far below its place the panel starts.
const PANEL_TRAVEL = 280
const DOCKED_FRAME_WIDTH = 280
const DOCKED_FRAME_HEIGHT = 400
const CHOICE_MIN_HEIGHT = 52
const CHOICES_MAX_WIDTH = 480

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    dockedFrame: {
      width: DOCKED_FRAME_WIDTH,
      height: DOCKED_FRAME_HEIGHT,
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    overlayFrame: {
      flex: 1,
    },
    mask: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    panel: {
      gap: design.actionGap,
      paddingTop: design.dialogGap,
      paddingHorizontal: design.dialogGap,
      paddingBottom: design.dialogGap,
      outlineWidth: 0,
    },
    group: {
      width: '100%',
      maxWidth: CHOICES_MAX_WIDTH,
      alignSelf: 'center',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      backgroundColor: design.background,
    },
    heading: {
      alignItems: 'center',
      gap: design.captionGap,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingVertical: design.buttonPaddingSmall,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: design.border,
    },
    headingTitle: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
      textAlign: 'center',
    },
    headingDescription: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    choice: {
      width: '100%',
      minHeight: CHOICE_MIN_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingHorizontal,
      backgroundColor: design.background,
      ...drawInsideRing(design.radiusPanel),
    },
    // Apart from the choice, so the round corners of its ring don't bend it.
    choiceLine: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 0,
      height: StyleSheet.hairlineWidth,
      backgroundColor: design.border,
    },
    pressedPlate: {
      backgroundColor: design.accent,
    },
    choiceDisabled: {
      opacity: design.disabledOpacity,
    },
    choiceLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    destructiveLabel: {
      color: design.destructiveInk,
    },
    cancel: {
      width: '100%',
      maxWidth: CHOICES_MAX_WIDTH,
      alignSelf: 'center',
      minHeight: CHOICE_MIN_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      backgroundColor: design.background,
      // Outside the ring would lie on the dimmed page and hardly show.
      ...drawInsideRing(design.radiusPanel),
    },
    cancelLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
