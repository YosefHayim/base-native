import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  type AlertDialogChoiceProps,
  AlertDialogCloser,
  type AlertDialogContentProps,
  AlertDialogExplanation,
  AlertDialogHeading,
  AlertDialogOpener,
  type AlertDialogTriggerProps,
  AlertDialogWindow,
  type AlertDialogWordsProps,
} from './alert-dialog-parts'
import { WindowWords } from './window-words'

export { AlertDialog } from './alert-dialog-parts'

interface AlertDialogOverlayProps {
  style?: StyleProp<ViewStyle>
}

interface AlertDialogBoxProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function AlertDialogTrigger({
  style,
  ...settings
}: AlertDialogTriggerProps) {
  const styles = useStyles(createStyles)

  return <AlertDialogOpener {...settings} style={[styles.trigger, style]} />
}

export function AlertDialogOverlay({ style }: AlertDialogOverlayProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.overlay, style]} />
}

export function AlertDialogContent({
  children,
  size = 'md',
  layout = 'stacked',
  style,
}: AlertDialogContentProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <AlertDialogWindow
      edgeGap={design.dialogGap}
      stageStyle={styles.stage}
      centerStyle={styles.center}
      cardStyle={[
        styles.content,
        layout == 'horizontal' && styles.contentHorizontal,
        size == 'md' && styles.contentDefault,
        size == 'sm' && styles.contentSmall,
        style,
      ]}
      overlay={<AlertDialogOverlay />}
    >
      {layout == 'stacked' && children}

      {layout == 'horizontal' && (
        <>
          <View style={styles.plate} />
          <View style={styles.side}>{children}</View>
        </>
      )}
    </AlertDialogWindow>
  )
}

export function AlertDialogHeader({ children, style }: AlertDialogBoxProps) {
  const styles = useStyles(createStyles)

  return (
    <WindowWords>
      <View style={[styles.header, style]}>{children}</View>
    </WindowWords>
  )
}

export function AlertDialogFooter({ children, style }: AlertDialogBoxProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.footer, style]}>{children}</View>
}

export function AlertDialogTitle({ children, style }: AlertDialogWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <AlertDialogHeading style={[styles.title, style]}>
      {children}
    </AlertDialogHeading>
  )
}

export function AlertDialogDescription({
  children,
  style,
}: AlertDialogWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <AlertDialogExplanation style={[styles.description, style]}>
      {children}
    </AlertDialogExplanation>
  )
}

export function AlertDialogMedia({ children, style }: AlertDialogBoxProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.media, style]}>{children}</View>
}

export function AlertDialogAction({
  variant = 'primary',
  ...choice
}: AlertDialogChoiceProps) {
  return <ChoiceButton {...choice} variant={variant} />
}

export function AlertDialogCancel({
  variant = 'outline',
  ...choice
}: AlertDialogChoiceProps) {
  return <ChoiceButton {...choice} variant={variant} />
}

// The button of both answers. A text child is written in the colour of its kind.
function ChoiceButton({
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  style,
}: AlertDialogChoiceProps) {
  const styles = useStyles(createStyles)
  let label = children

  if (typeof children == 'string') {
    label = (
      <Text
        style={[
          styles.choiceLabel,
          variant == 'primary' && styles.labelDefault,
          variant == 'destructive' && styles.labelDestructive,
          variant == 'outline' && styles.labelOutline,
          variant == 'secondary' && styles.labelSecondary,
          variant == 'ghost' && styles.labelGhost,
          variant == 'link' && styles.labelLink,
        ]}
      >
        {children}
      </Text>
    )
  }

  return (
    <AlertDialogCloser
      onPress={onPress}
      style={[
        styles.choice,
        size == 'md' && styles.sizeDefault,
        size == 'sm' && styles.sizeSmall,
        size == 'lg' && styles.sizeLarge,
        variant == 'primary' && styles.choiceDefault,
        variant == 'destructive' && styles.choiceDestructive,
        variant == 'outline' && styles.choiceOutline,
        variant == 'secondary' && styles.choiceSecondary,
        variant == 'ghost' && styles.choiceGhost,
        variant == 'link' && styles.choiceLink,
        style,
      ]}
    >
      {label}
    </AlertDialogCloser>
  )
}

const MEDIA_SIDE = 64
const SMALL_CARD_WIDTH = 320
const PLATE_WIDTH = 160
const DESCRIPTION_LINE_HEIGHT = 21

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    stage: {
      flex: 1,
    },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: design.dialogGap,
    },
    overlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    content: {
      width: '100%',
      gap: design.dialogGap,
      padding: design.dialogPadding,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.background,
      boxShadow: design.dialogShadow,
      outlineWidth: 0,
    },
    contentDefault: {
      maxWidth: design.dialogMaxWidth,
    },
    contentSmall: {
      maxWidth: SMALL_CARD_WIDTH,
    },
    contentHorizontal: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: 0,
      padding: 0,
      overflow: 'hidden',
    },
    plate: {
      width: PLATE_WIDTH,
      backgroundColor: design.secondary,
    },
    side: {
      flex: 1,
      gap: design.dialogGap,
      padding: design.dialogPadding,
    },
    header: {
      flexDirection: 'column',
      gap: design.captionGap,
    },
    footer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: design.actionGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: DESCRIPTION_LINE_HEIGHT,
    },
    media: {
      alignItems: 'center',
      alignSelf: 'center',
      justifyContent: 'center',
      width: MEDIA_SIDE,
      height: MEDIA_SIDE,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    trigger: {
      alignSelf: 'flex-start',
    },
    choice: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    choiceDefault: {
      backgroundColor: design.primary,
    },
    choiceDestructive: {
      backgroundColor: design.destructive,
    },
    choiceOutline: {
      backgroundColor: design.transparent,
      borderWidth: 1,
      borderColor: design.border,
    },
    choiceSecondary: {
      backgroundColor: design.secondary,
    },
    choiceGhost: {
      backgroundColor: design.transparent,
    },
    choiceLink: {
      backgroundColor: design.transparent,
    },
    choiceLabel: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    labelDefault: {
      color: design.primaryForeground,
    },
    labelDestructive: {
      color: design.destructiveForeground,
    },
    labelOutline: {
      color: design.foreground,
    },
    labelSecondary: {
      color: design.secondaryForeground,
    },
    labelGhost: {
      color: design.foreground,
    },
    labelLink: {
      color: design.primaryInk,
    },
    sizeDefault: {
      height: design.controlHeight,
    },
    sizeSmall: {
      height: design.controlHeightSmall,
    },
    sizeLarge: {
      height: design.controlHeightLarge,
    },
  })

  return styles
}

prepareStyles(createStyles)
