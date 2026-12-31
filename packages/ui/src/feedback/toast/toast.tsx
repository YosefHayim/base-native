import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { CheckMark } from '../../icons/check-mark'
import { CloseIcon } from '../../icons/single/close-glyph'
import { InfoIcon } from '../../icons/single/info-glyph'
import { WarningIcon } from '../../icons/single/warning-glyph'
import { Spinner } from '../spinner/spinner'
import {
  SelectableToastWords,
  ToastActionButton,
  type ToastCardProps,
  ToastCloseButton,
  ToasterBox,
  type ToasterProps,
  ToastPlateBox,
  type ToastPlateProps,
  ToastProgressTrack,
  type ToastProps,
  ToastSign,
  ToastViewportBox,
  type ToastViewportProps,
  ToastWords,
  ToastWordsBox,
  useToastCard,
  useToastVariant,
} from './parts'
import type { ToastVariant } from './shelf'

export { type ToastPosition, useToast } from './parts'
export { type ToastVariant, toast } from './shelf'

interface ToastProgressProps {
  label: string | null
  portion: number
}

interface ToastTextProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

interface ToastCloseProps {
  label?: string
  style?: StyleProp<ViewStyle>
}

interface ToastActionProps {
  children: ReactNode
  onPress: () => void
  style?: StyleProp<ViewStyle>
}

// One in the app is enough. It shows what toast() is called with, from anywhere.
export function Toaster(toaster: ToasterProps) {
  const styles = useStyles(createStyles)

  const looks = {
    viewport: styles.viewport,
    toasts: styles.toasts,
    room: styles.room,
  }

  return <ToasterBox {...toaster} Card={ToastCard} looks={looks} />
}

// A place on the screen for toasts that an app draws itself.
export function ToastViewport(viewport: ToastViewportProps) {
  const styles = useStyles(createStyles)

  const looks = {
    viewport: styles.viewport,
    toasts: styles.toasts,
    room: styles.room,
  }

  return <ToastViewportBox {...viewport} looks={looks} />
}

export function Toast({ onClose, style, ...plate }: ToastProps) {
  const styles = useStyles(createStyles)

  if (onClose == null) {
    return <ToastPlate {...plate} isLeaving={false} round={0} style={style} />
  }

  return (
    <ToastPlate
      {...plate}
      isLeaving={false}
      round={0}
      style={[styles.roomForClose, style]}
      onClose={onClose}
    />
  )
}

// What a toaster draws for every toast() call.
function ToastCard(card: ToastCardProps) {
  const styles = useStyles(createStyles)
  const { plate, pressWords, runAction } = useToastCard(card)
  const { showCloseButton, closeLabel, shownToast } = card
  const { title, variant, description, picture, actionLabel } = shownToast

  return (
    <ToastPlate
      {...plate}
      progressLabel={shownToast.progressLabel}
      progressPortion={shownToast.progressPortion}
    >
      <View style={styles.row}>
        {picture != null && <View style={styles.beside}>{picture}</View>}

        {picture == null && variant != 'default' && (
          <View style={styles.beside}>
            <ToastIcon />
          </View>
        )}

        <View style={styles.wordsAndAction}>
          <ToastWordsBox
            isPressable={showCloseButton == false}
            style={styles.words}
            onPress={pressWords}
          >
            <ToastTitle>{title}</ToastTitle>
            <ToastDescription>{description}</ToastDescription>
          </ToastWordsBox>

          {actionLabel != null && (
            <ToastAction onPress={runAction}>{actionLabel}</ToastAction>
          )}
        </View>

        {showCloseButton && (
          <ToastClose label={closeLabel} style={styles.closeInRow} />
        )}
      </View>
    </ToastPlate>
  )
}

function ToastPlate({
  children,
  progressPortion = null,
  progressLabel = null,
  ...plate
}: ToastPlateProps & Pick<ToastProps, 'progressPortion' | 'progressLabel'>) {
  const styles = useStyles(createStyles)

  const looks = {
    room: styles.room,
    plate: styles.plate,
    destructivePlate: styles.destructivePlate,
    clearPlate: styles.clearPlate,
    contents: styles.contents,
    shadow: styles.shadow,
  }

  return (
    <ToastPlateBox {...plate} looks={looks}>
      {children}

      {progressPortion != null && (
        <ToastProgress label={progressLabel} portion={progressPortion} />
      )}
    </ToastPlateBox>
  )
}

function ToastProgress({ label, portion }: ToastProgressProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.progress}>
      <ToastProgressTrack
        fillStyle={styles.progressFill}
        portion={portion}
        restStyle={styles.progressRest}
        style={styles.progressTrack}
      />
      <ToastDescription>{label}</ToastDescription>
    </View>
  )
}

export function ToastIcon() {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const variant = useToastVariant()

  return (
    <ToastSign style={styles.iconSlot}>
      {pickToastIcon(variant, design)}
    </ToastSign>
  )
}

export function ToastTitle({ children, style }: ToastTextProps) {
  const styles = useStyles(createStyles)
  const variant = useToastVariant()

  return (
    <SelectableToastWords
      style={[styles.title, pickToastTitleLook(variant, styles), style]}
    >
      {children}
    </SelectableToastWords>
  )
}

export function ToastDescription({ children, style }: ToastTextProps) {
  const styles = useStyles(createStyles)
  const variant = useToastVariant()

  if (children == null) {
    return null
  }

  return (
    <SelectableToastWords
      style={[
        styles.description,
        variant == 'destructive' && styles.wordsOnRed,
        style,
      ]}
    >
      {children}
    </SelectableToastWords>
  )
}

export function ToastClose({ label, style }: ToastCloseProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const variant = useToastVariant()
  let crossColor = design.mutedForeground

  if (variant == 'destructive') {
    crossColor = design.destructiveForeground
  }

  return (
    <ToastCloseButton
      label={label}
      style={[styles.closeButton, { outlineColor: crossColor }, style]}
    >
      <CloseIcon color={crossColor} width={16} />
    </ToastCloseButton>
  )
}

export function ToastAction({ children, onPress, style }: ToastActionProps) {
  const styles = useStyles(createStyles)
  const variant = useToastVariant()

  return (
    <ToastActionButton
      ownStyle={style}
      pressedStyle={styles.actionPressed}
      style={[styles.action, variant == 'destructive' && styles.actionOnRed]}
      onPress={onPress}
    >
      <ToastWords style={styles.actionLabel}>{children}</ToastWords>
    </ToastActionButton>
  )
}

function pickToastTitleLook(variant: ToastVariant, styles: Styles) {
  switch (variant) {
    case 'default':
    case 'info':
    case 'warning':
    case 'loading':
      return null

    case 'quiet':
      return styles.mutedTitle

    case 'accent':
    case 'success':
      return styles.brandTitle

    case 'error':
      return styles.errorTitle

    case 'destructive':
      return styles.wordsOnRed
  }
}

function pickToastIcon(variant: ToastVariant, design: Design) {
  switch (variant) {
    case 'default':
    case 'info':
      return <InfoIcon color={design.foreground} width={16} />

    case 'quiet':
      return <InfoIcon color={design.mutedForeground} width={16} />

    case 'accent':
      return <InfoIcon color={design.primaryInk} width={16} />

    case 'success':
      return <CheckMark color={design.primaryInk} />

    case 'warning':
      return <WarningIcon color={design.foreground} width={16} />

    case 'error':
      return <WarningIcon color={design.destructiveInk} width={16} />

    case 'destructive':
      return <WarningIcon color={design.destructiveForeground} width={16} />

    case 'loading':
      return <Spinner entrance="none" />
  }
}

const TOAST_MAX_WIDTH = 420
const TOAST_LINE_HEIGHT = 20
const SMALLEST_WORDS_WIDTH = 120
const PROGRESS_HEIGHT = 6

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    viewport: {
      position: 'absolute',
      zIndex: 1,
      start: 0,
      end: 0,
      paddingHorizontal: design.dialogGap,
    },
    toasts: {
      gap: design.actionGap,
    },
    room: {
      width: '100%',
      maxWidth: TOAST_MAX_WIDTH,
    },
    plate: {
      alignSelf: 'center',
      width: '100%',
      gap: design.actionGap,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingVertical: design.buttonPaddingSmall,
      borderWidth: 1,
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
      borderColor: design.border,
      backgroundColor: design.card,
      boxShadow: design.panelShadow,
    },
    destructivePlate: {
      borderColor: design.destructive,
      backgroundColor: design.destructive,
    },
    clearPlate: {
      borderColor: design.transparent,
      backgroundColor: design.transparent,
      boxShadow: 'none',
    },
    contents: {
      gap: design.actionGap,
    },
    shadow: {
      position: 'absolute',
      top: -1,
      bottom: -1,
      start: -1,
      end: -1,
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
      boxShadow: design.panelShadow,
    },
    roomForClose: {
      paddingEnd:
        design.controlHeightSmall + design.captionGap + design.actionGap,
    },
    // The buttons are taller than one line of words, but they must not make the
    // toast taller.
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.actionGap,
      marginVertical: (TOAST_LINE_HEIGHT - design.controlHeightSmall) / 2,
    },
    // On a narrow screen the action goes below the words instead of squeezing
    // them.
    wordsAndAction: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      columnGap: design.dialogGap,
    },
    words: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: SMALLEST_WORDS_WIDTH,
      gap: 2,
      paddingVertical: (design.controlHeightSmall - TOAST_LINE_HEIGHT) / 2,
    },
    beside: {
      paddingVertical: (design.controlHeightSmall - TOAST_LINE_HEIGHT) / 2,
    },
    iconSlot: {
      width: TOAST_LINE_HEIGHT,
      height: TOAST_LINE_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: TOAST_LINE_HEIGHT,
    },
    mutedTitle: {
      color: design.mutedForeground,
    },
    brandTitle: {
      color: design.primaryInk,
    },
    errorTitle: {
      color: design.destructiveInk,
    },
    wordsOnRed: {
      color: design.destructiveForeground,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: TOAST_LINE_HEIGHT,
    },
    progress: {
      gap: design.captionGap,
    },
    progressTrack: {
      flexDirection: 'row',
      height: PROGRESS_HEIGHT,
      overflow: 'hidden',
      borderRadius: PROGRESS_HEIGHT / 2,
      backgroundColor: design.secondary,
    },
    progressFill: {
      flexBasis: 0,
      backgroundColor: design.primary,
    },
    progressRest: {
      flexBasis: 0,
    },
    closeButton: {
      position: 'absolute',
      top: design.captionGap,
      end: design.captionGap,
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeInRow: {
      position: 'relative',
      top: 0,
      end: 0,
      marginEnd: -design.actionGap,
    },
    action: {
      alignSelf: 'flex-start',
      justifyContent: 'center',
      minHeight: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.card,
    },
    actionOnRed: {
      outlineColor: design.destructiveForeground,
    },
    actionPressed: {
      backgroundColor: design.secondary,
    },
    actionLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

prepareStyles(createStyles)
