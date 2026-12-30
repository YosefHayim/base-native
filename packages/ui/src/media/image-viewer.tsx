import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Icon, type IconName } from '../icons/icon'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type ImageViewerProps,
  PictureWell,
  ShownPicture,
  useImageViewer,
  ViewerButton,
  ViewerShell,
} from './image-viewer-parts'

export { type PictureStep, stepPicturePlace } from './image-viewer-gestures'
export type { ImageViewerStage, ViewerPicture } from './image-viewer-parts'
export type { ImageViewerWords } from './image-viewer-words'

export function ImageViewer(settings: ImageViewerProps) {
  const { stage = 'screen', style, entrance } = settings
  const viewer = useImageViewer(settings)
  const styles = useStyles(createStyles)
  const { words, picture } = viewer

  if (viewer.isMounted == false) {
    return null
  }

  return (
    <Entrance
      preset={entrance}
      style={[
        stage == 'frame' && style,
        stage == 'parent' && [styles.parent, style],
      ]}
    >
      <ViewerShell
        stage={stage}
        fade={viewer.fade}
        onRequestClose={viewer.close}
        screenStyle={styles.screen}
        frameStyle={styles.frame}
        parentStyle={styles.parent}
        passedStyle={style}
      >
        <View style={styles.stage}>
          <View style={styles.topBar}>
            <ControlButton
              isQuiet={false}
              label={words.close}
              mark="close"
              onPress={viewer.close}
            />
            <Text style={styles.placeCaption}>{viewer.placeCaption}</Text>
          </View>

          <PictureWell
            label={viewer.wellLabel}
            motion={viewer.motion}
            onLayout={viewer.rememberWell}
            panHandlers={viewer.panHandlers}
            style={styles.pictureWell}
            frameStyle={styles.pictureFrame}
          >
            {picture != null && (
              <ShownPicture
                picture={picture}
                imageStyle={styles.picture}
                drawingStyle={styles.drawing}
              />
            )}
            {picture != null && (
              <View style={styles.captionLine}>
                <View style={styles.captionPlate}>
                  <Text style={styles.caption}>{picture.label}</Text>
                </View>
              </View>
            )}
          </PictureWell>

          <View style={styles.bottomBar}>
            <ControlButton
              isQuiet={viewer.isFirst}
              label={words.earlier}
              mark="chevron-left"
              onPress={viewer.showEarlier}
            />
            <ControlButton
              isQuiet={viewer.isSmallest}
              label={words.zoomOut}
              mark="minus"
              onPress={viewer.zoomOut}
            />
            <Text style={styles.zoomCaption}>{viewer.zoomCaption}</Text>
            <ControlButton
              isQuiet={viewer.isLargest}
              label={words.zoomIn}
              mark="plus"
              onPress={viewer.zoomIn}
            />
            <ControlButton
              isQuiet={viewer.isLast}
              label={words.later}
              mark="chevron-right"
              onPress={viewer.showLater}
            />
          </View>
        </View>
      </ViewerShell>
    </Entrance>
  )
}

interface ControlButtonProps {
  label: string
  mark: IconName
  isQuiet: boolean
  onPress: () => void
}

function ControlButton({ label, mark, isQuiet, onPress }: ControlButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <ViewerButton
      label={label}
      isQuiet={isQuiet}
      hitSlop={design.actionGap}
      onPress={onPress}
      style={styles.control}
      pressedStyle={styles.controlPressed}
      quietStyle={styles.quiet}
    >
      <Icon
        color={design.viewerInk}
        height={VIEWER_MARK_SIZE}
        name={mark}
        width={VIEWER_MARK_SIZE}
      />
    </ViewerButton>
  )
}

const FRAME_HEIGHT = 360
const VIEWER_MARK_SIZE = 16
// Weaker than other disabled controls: on black, half strength still looks ready.
const QUIET_CONTROL_OPACITY = 0.3

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: design.viewerBackground,
    },
    parent: {
      flex: 1,
      backgroundColor: design.viewerBackground,
    },
    frame: {
      alignSelf: 'stretch',
      width: '100%',
      height: FRAME_HEIGHT,
      borderRadius: design.radiusLarge,
      overflow: 'hidden',
      backgroundColor: design.viewerBackground,
    },
    stage: {
      flex: 1,
      backgroundColor: design.viewerBackground,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: design.buttonPaddingSmall,
      gap: design.actionGap,
    },
    placeCaption: {
      color: design.viewerInk,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    pictureWell: {
      flex: 1,
      minHeight: 0,
      overflow: 'hidden',
    },
    pictureFrame: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    picture: {
      width: '100%',
      height: '100%',
    },
    drawing: {
      width: '100%',
      height: '100%',
    },
    captionLine: {
      position: 'absolute',
      start: design.dialogGap,
      end: design.dialogGap,
      bottom: design.dialogGap,
      alignItems: 'center',
    },
    captionPlate: {
      paddingVertical: design.captionGap,
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusMedium,
      backgroundColor: design.scrim,
      alignItems: 'center',
    },
    caption: {
      color: design.viewerInk,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    bottomBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: design.buttonPaddingSmall,
      paddingHorizontal: design.captionGap,
      gap: design.captionGap,
    },
    control: {
      outlineColor: design.viewerInk,
      width: design.controlHeight,
      height: design.controlHeight,
      borderRadius: design.radiusMedium,
      backgroundColor: design.viewerControl,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    controlPressed: {
      backgroundColor: design.viewerControlPressed,
    },
    quiet: {
      opacity: QUIET_CONTROL_OPACITY,
    },
    zoomCaption: {
      color: design.viewerInk,
      fontSize: design.labelSize,
      fontWeight: '600',
      textAlign: 'center',
      flexShrink: 0,
    },
  })

  return styles
}

prepareStyles(createStyles)
