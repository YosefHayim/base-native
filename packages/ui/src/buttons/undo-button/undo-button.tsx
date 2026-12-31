import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CheckMark } from '../icons/check-mark'
import { Text } from '../words-and-labels/text'
import {
  UndoButtonBorder,
  UndoButtonBox,
  UndoButtonFace,
  UndoButtonFill,
  UndoButtonHole,
  UndoButtonMark,
  type UndoButtonProps,
  UndoButtonSeconds,
  type UndoButtonSize,
  UndoButtonTimeLine,
  type UndoButtonVariant,
} from './undo-button-parts'

export type {
  UndoButtonSize,
  UndoButtonVariant,
} from './undo-button-parts'

export function UndoButton(settings: UndoButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const colors = pickColors(settings.variant ?? 'primary', design)
  const measures = pickMeasures(settings.size ?? 'md', design)

  return (
    <UndoButtonBox
      {...settings}
      height={measures.height}
      paddingHorizontal={measures.paddingHorizontal}
      plateStyle={styles.plate}
      pressedStyle={styles.pressed}
      disabledStyle={styles.disabled}
    >
      <UndoButtonFill
        style={styles.layer}
        color={colors.fill}
        pressedColor={colors.fillPressed}
      />
      <UndoButtonHole style={[styles.layer, styles.hole]} />
      <UndoButtonBorder style={[styles.layer, styles.borderLine]} />
      <UndoButtonTimeLine
        style={styles.layer}
        color={colors.line}
        cornerRadius={design.radiusMedium}
      />

      <UndoButtonFace when="ready" style={styles.face}>
        {function showLabel() {
          return (
            <Text
              numberOfLines={1}
              style={[styles.label, { color: colors.ink }]}
            >
              {settings.label}
            </Text>
          )
        }}
      </UndoButtonFace>

      <UndoButtonFace when="counting" style={styles.face}>
        {function showUndo(words) {
          return (
            <>
              <UndoButtonMark color={design.foreground} side={MARK_SIDE} />
              <Text numberOfLines={1} style={styles.label}>
                {words.undo}
              </Text>
              <UndoButtonSeconds style={[styles.label, styles.seconds]} />
            </>
          )
        }}
      </UndoButtonFace>

      <UndoButtonFace when="done" style={styles.face}>
        {function showDone(words) {
          return (
            <>
              <CheckMark color={colors.ink} />
              <Text
                numberOfLines={1}
                style={[styles.label, { color: colors.ink }]}
              >
                {words.jobDone}
              </Text>
            </>
          )
        }}
      </UndoButtonFace>
    </UndoButtonBox>
  )
}

const MARK_SIDE = 16

function pickMeasures(size: UndoButtonSize, design: Design) {
  switch (size) {
    case 'sm':
      return {
        height: design.controlHeightSmall,
        paddingHorizontal: design.buttonPaddingSmall,
      }

    case 'md':
      return {
        height: design.controlHeight,
        paddingHorizontal: design.buttonPaddingHorizontal,
      }

    case 'lg':
      return {
        height: design.controlHeightLarge,
        paddingHorizontal: design.buttonPaddingLarge,
      }
  }
}

function pickColors(variant: UndoButtonVariant, design: Design) {
  switch (variant) {
    case 'primary':
      return {
        fill: design.primary,
        fillPressed: design.primaryPressed,
        ink: design.primaryForeground,
        line: design.primaryInk,
      }

    case 'destructive':
      return {
        fill: design.destructive,
        fillPressed: design.destructivePressed,
        ink: design.destructiveForeground,
        line: design.destructive,
      }

    case 'outline':
      return {
        fill: design.background,
        fillPressed: design.accent,
        ink: design.foreground,
        line: design.primaryInk,
      }

    case 'secondary':
      return {
        fill: design.secondary,
        fillPressed: design.secondaryPressed,
        ink: design.secondaryForeground,
        line: design.primaryInk,
      }
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      borderRadius: design.radiusMedium,
      userSelect: 'none',
    },
    pressed: {
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusMedium,
    },
    hole: {
      backgroundColor: design.background,
    },
    borderLine: {
      borderWidth: 1,
      borderColor: design.border,
    },
    face: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    seconds: {
      color: design.mutedForeground,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
