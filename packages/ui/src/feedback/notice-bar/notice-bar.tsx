import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Icon } from '../icons/icon'
import { CloseIcon } from '../icons/single/close-glyph'
import {
  NoticeBarBox,
  type NoticeBarProps,
  NoticeClose,
  NoticeMessage,
  type NoticeVariant,
} from './notice-bar-parts'

export { type NoticeVariant, pickNoticeTravel } from './notice-bar-parts'

export function NoticeBar({
  message,
  variant = 'default',
  icon = null,
  ...settings
}: NoticeBarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const chosenLook = pickNoticeLook(variant, styles)
  const inkColor = readNoticeInkColor(variant, design)

  return (
    <NoticeBarBox
      {...settings}
      shellStyle={styles.shell}
      plateStyle={[styles.plate, chosenLook.plate]}
    >
      {icon != null && (
        <View style={styles.noticeMark}>
          <Icon
            color={inkColor}
            height={NOTICE_MARK_SIZE}
            name={icon}
            width={NOTICE_MARK_SIZE}
          />
        </View>
      )}

      <NoticeMessage
        message={message}
        laneStyle={styles.lane}
        trackStyle={styles.track}
        textStyle={[styles.message, chosenLook.ink]}
        repeatStyle={styles.repeatMessage}
      />

      <NoticeClose style={styles.closePress}>
        <CloseIcon color={inkColor} width={16} />
      </NoticeClose>
    </NoticeBarBox>
  )
}

const NOTICE_MARK_SIZE = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    shell: {
      alignSelf: 'stretch',
      width: '100%',
    },
    plate: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: design.actionGap,
      width: '100%',
      minHeight: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingVertical: design.buttonPaddingExtraSmall,
      borderWidth: 1,
      borderRadius: design.radiusNotice,
    },
    noticeMark: {
      alignItems: 'center',
      flexShrink: 0,
      height: NOTICE_MARK_SIZE,
      justifyContent: 'center',
      width: NOTICE_MARK_SIZE,
    },
    lane: {
      alignItems: 'center',
      flexDirection: 'row',
      flexGrow: 1,
      flexShrink: 1,
      justifyContent: 'flex-start',
      minWidth: 0,
      overflow: 'hidden',
    },
    track: {
      alignItems: 'center',
      alignSelf: 'flex-start',
      flexDirection: 'row',
      flexShrink: 0,
    },
    message: {
      flexShrink: 0,
      fontSize: design.labelSize,
    },
    repeatMessage: {
      flexShrink: 0,
      marginStart: design.dialogGap,
    },
    closePress: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: design.controlHeightSmall,
      minWidth: design.controlHeightSmall,
      // The 32px target overhangs so the 16px mark sits on the plate padding.
      marginEnd: -design.actionGap,
    },
    neutralPlate: {
      backgroundColor: design.card,
      borderColor: design.border,
    },
    neutralInk: {
      color: design.foreground,
    },
    guidePlate: {
      backgroundColor: design.secondary,
      borderColor: design.border,
    },
    guideInk: {
      color: design.foreground,
    },
    successPlate: {
      backgroundColor: design.card,
      borderColor: design.border,
    },
    successInk: {
      color: design.primaryInk,
    },
    warningPlate: {
      backgroundColor: design.card,
      borderColor: design.border,
    },
    warningInk: {
      color: design.foreground,
    },
    dangerPlate: {
      backgroundColor: design.card,
      borderColor: design.border,
    },
    dangerInk: {
      color: design.destructiveInk,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickNoticeLook(tone: NoticeVariant, styles: Styles) {
  switch (tone) {
    case 'default':
      return { ink: styles.neutralInk, plate: styles.neutralPlate }

    case 'info':
      // Guide colors are the info tone.
      return { ink: styles.guideInk, plate: styles.guidePlate }

    case 'success':
      return { ink: styles.successInk, plate: styles.successPlate }

    case 'warning':
      return { ink: styles.warningInk, plate: styles.warningPlate }

    case 'destructive':
      return { ink: styles.dangerInk, plate: styles.dangerPlate }
  }
}

function readNoticeInkColor(tone: NoticeVariant, design: Design): string {
  switch (tone) {
    case 'default':
    case 'info':
    case 'warning':
      return design.foreground

    case 'success':
      return design.primaryInk

    case 'destructive':
      return design.destructiveInk
  }
}

prepareStyles(createStyles)
