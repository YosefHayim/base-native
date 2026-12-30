import { StyleSheet, View } from 'react-native'
import { drawInsideRing } from '../design/inside-ring'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  type SwipeActionProps,
  SwipeActionRow,
  SwipeActionWords,
  type SwipeButton,
  SwipeButtonPress,
} from './swipe-action-parts'

export type {
  SwipeButton,
  SwipeButtonVariant,
  SwipeRest,
} from './swipe-action-parts'

export function SwipeAction({
  title,
  description,
  children,
  style,
  ...settings
}: SwipeActionProps) {
  const styles = useStyles(createStyles)
  const plates = {
    default: styles.defaultPlate,
    destructive: styles.destructivePlate,
  }
  const labels = {
    default: styles.defaultLabel,
    destructive: styles.destructiveLabel,
  }

  function showButton(button: SwipeButton) {
    const variant = button.variant ?? 'default'
    const ring = { outlineColor: labels[variant].color }

    return (
      <SwipeButtonPress
        key={button.name}
        name={button.name}
        style={[styles.menuButton, plates[variant], ring]}
        pressedStyle={styles.pressed}
      >
        <Text style={labels[variant]}>{button.label}</Text>
      </SwipeButtonPress>
    )
  }

  function showWords() {
    if (children != null) {
      return <View style={styles.ownRow}>{children}</View>
    }

    return (
      <SwipeActionWords style={styles.words}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.detail}>{description}</Text>
      </SwipeActionWords>
    )
  }

  return (
    <SwipeActionRow
      {...settings}
      style={[styles.shell, style]}
      clipStyle={styles.clip}
      fullPullStyles={plates}
      stripStyle={styles.strip}
      faceStyle={styles.face}
      pressStyle={styles.facePress}
      showButton={showButton}
    >
      {showWords()}
    </SwipeActionRow>
  )
}

const FULL_STRETCH = '100%'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    shell: {
      width: FULL_STRETCH,
      maxWidth: FULL_STRETCH,
      minWidth: 0,
      alignSelf: 'stretch',
    },
    clip: {
      width: FULL_STRETCH,
      maxWidth: FULL_STRETCH,
      minWidth: 0,
      overflow: 'hidden',
      position: 'relative',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.card,
    },
    // Holds the buttons of one side.
    strip: {
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'stretch',
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
    },
    menuButton: {
      flexShrink: 0,
      minWidth: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingSmall,
      justifyContent: 'center',
      alignItems: 'center',
      ...drawInsideRing(0),
    },
    defaultPlate: {
      backgroundColor: design.primary,
    },
    destructivePlate: {
      backgroundColor: design.destructive,
    },
    pressed: {
      opacity: 0.8,
    },
    defaultLabel: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    destructiveLabel: {
      color: design.destructiveForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    // The part that slides.
    face: {
      flexShrink: 0,
      overflow: 'hidden',
      zIndex: 1,
      backgroundColor: design.background,
    },
    // The mark of the keyboard stays inside the row.
    facePress: {
      flexGrow: 1,
      borderRadius: design.radiusMedium,
      ...drawInsideRing(design.radiusMedium, 3),
    },
    ownRow: {
      width: FULL_STRETCH,
    },
    words: {
      width: FULL_STRETCH,
      gap: design.captionGap,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingVertical: design.fieldPaddingHorizontal,
      userSelect: 'none',
    },
    title: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    detail: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

prepareStyles(createStyles)
