import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Icon } from '../../icons/icon/icon'
import { CloseIcon } from '../../icons/single/close-glyph'
import { PlusIcon } from '../../icons/single/plus-glyph'
import { Text } from '../../words-and-labels/text/text'
import {
  SpeedDialBox,
  type SpeedDialButton,
  type SpeedDialProps,
  SpeedDialRound,
  SpeedDialScrim,
  SpeedDialStack,
} from './parts'

export {
  pickSpeedDialTap,
  type SpeedDialAfterTap,
  type SpeedDialButton,
  type SpeedDialTap,
} from './parts'

export function SpeedDial(settings: SpeedDialProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  function showLabeledButton(button: SpeedDialButton, isPressed: boolean) {
    return (
      <View style={styles.labeledButton}>
        <View style={[styles.labelPlate, isPressed && styles.pressed]}>
          <Text style={styles.buttonLabel}>{button.label}</Text>
        </View>

        <View style={[styles.circle, isPressed && styles.pressed]}>
          <Icon
            color="foreground"
            height={ICON_SIZE}
            name={button.icon}
            width={ICON_SIZE}
          />
        </View>
      </View>
    )
  }

  function showRoundMark(isOpen: boolean) {
    if (isOpen) {
      return <CloseIcon color={design.primaryForeground} width={MARK_SIZE} />
    }

    return <PlusIcon color={design.primaryForeground} width={MARK_SIZE} />
  }

  return (
    <SpeedDialBox
      {...settings}
      riseDistance={RISE_DISTANCE}
      stageStyle={styles.stage}
      openStageStyle={styles.stageOpen}
    >
      <SpeedDialScrim style={styles.scrim} pressStyle={styles.scrimPress} />

      <View style={styles.stackColumn}>
        <SpeedDialStack style={styles.stack}>
          {showLabeledButton}
        </SpeedDialStack>

        <SpeedDialRound style={styles.round} pressedStyle={styles.roundPressed}>
          {showRoundMark}
        </SpeedDialRound>
      </View>
    </SpeedDialBox>
  )
}

const OPEN_STAGE_HEIGHT = 300
const ROUND_SIDE = 56
const ROUND_RADIUS = 28
const LABELED_SIDE = 40
const LABELED_RADIUS = 20
const MARK_SIZE = 20
const ICON_SIZE = 18
// How far the buttons rise while they appear.
const RISE_DISTANCE = 8

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    stage: {
      width: '100%',
      position: 'relative',
      justifyContent: 'flex-end',
      alignItems: 'flex-end',
      padding: design.dialogGap,
    },
    stageOpen: {
      minHeight: OPEN_STAGE_HEIGHT,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      zIndex: 0,
      backgroundColor: design.scrim,
    },
    scrimPress: {
      ...StyleSheet.absoluteFill,
    },
    stackColumn: {
      zIndex: 1,
      position: 'relative',
      alignItems: 'flex-end',
      gap: design.actionGap,
    },
    stack: {
      alignItems: 'flex-end',
      gap: design.actionGap,
    },
    labeledButton: {
      marginEnd: (ROUND_SIDE - LABELED_SIDE) / 2,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    labelPlate: {
      backgroundColor: design.card,
      borderColor: design.border,
      borderWidth: 1,
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.buttonPaddingSmall,
      paddingVertical: design.captionGap,
    },
    buttonLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    circle: {
      width: LABELED_SIDE,
      height: LABELED_SIDE,
      borderRadius: LABELED_RADIUS,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.card,
      borderColor: design.border,
      borderWidth: 1,
    },
    pressed: {
      backgroundColor: design.secondaryPressed,
    },
    round: {
      width: ROUND_SIDE,
      height: ROUND_SIDE,
      borderRadius: ROUND_RADIUS,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.primary,
    },
    roundPressed: {
      backgroundColor: design.primaryPressed,
    },
  })

  return styles
}

prepareStyles(createStyles)
