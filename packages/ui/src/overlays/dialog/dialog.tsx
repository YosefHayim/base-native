import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Text } from '../../words-and-labels/text/text'
import { WindowWords } from '../window-words'
import {
  DialogActions,
  DialogCloseButton,
  DialogHeading,
  type DialogProps,
  DialogTitle,
  DialogWindow,
} from './parts'

export function Dialog({
  description,
  closeLabel,
  showCloseButton = true,
  layout = 'stacked',
  children,
  ...settings
}: DialogProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  const words = (
    <>
      <DialogHeading style={styles.heading}>
        <DialogTitle style={styles.title}>{settings.title}</DialogTitle>
        {showCloseButton && (
          <DialogCloseButton style={styles.closeButton}>
            <Text style={styles.closeLabel}>{closeLabel}</Text>
          </DialogCloseButton>
        )}
      </DialogHeading>
      <WindowWords>
        <Text style={styles.message}>{description}</Text>
      </WindowWords>
      <DialogActions style={styles.actions}>{children}</DialogActions>
    </>
  )

  return (
    <DialogWindow
      {...settings}
      edgeGap={design.dialogGap}
      fadeMilliseconds={FADE_MILLISECONDS}
      closedScale={CLOSED_SCALE}
      fillStyle={styles.fill}
      scrimStyle={styles.scrim}
      cardStyle={[styles.card, layout == 'horizontal' && styles.cardHorizontal]}
    >
      {layout == 'stacked' && words}

      {layout == 'horizontal' && (
        <>
          <View style={styles.plate} />
          <View style={styles.side}>{words}</View>
        </>
      )}
    </DialogWindow>
  )
}

const FADE_MILLISECONDS = 200
// How small the card is when it starts to appear.
const CLOSED_SCALE = 0.95
const PLATE_WIDTH = 160
const MESSAGE_LINE_HEIGHT = 21

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    fill: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: design.dialogGap,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    card: {
      width: '100%',
      maxWidth: design.dialogMaxWidth,
      gap: design.dialogGap,
      padding: design.dialogPadding,
      borderRadius: design.radiusExtraLarge,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.card,
      boxShadow: design.dialogShadow,
      outlineWidth: 0,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.actionGap,
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    closeButton: {
      // The word, not its press padding, lines up with the card's right edge.
      marginEnd: -design.actionGap,
      paddingHorizontal: design.actionGap,
      paddingVertical: design.captionGap,
    },
    closeLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    message: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: MESSAGE_LINE_HEIGHT,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: design.actionGap,
    },
    cardHorizontal: {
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
  })

  return styles
}

prepareStyles(createStyles)
