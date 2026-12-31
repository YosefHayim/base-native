import type { ReactNode } from 'react'
import {
  type ImageSourcePropType,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { neverScrolls, scrollsUpAndDown } from '../device/web-touches'
import { UndoIcon } from '../icons/single/undo-glyph'
import {
  type ImageCrop,
  readCropRatio,
  readViewOfCrop,
} from './image-cropper-crop'
import {
  CropperStage,
  type CropperToolsState,
  type ImageCropperProps,
  type ImageCropperShape,
  usePhotoRatio,
} from './image-cropper-parts'
import { CropPhoto } from './image-cropper-photo'
import { CropButton, TurnRuler, ZoomBar, ZoomSign } from './image-cropper-tools'

export type { ImageCrop } from './image-cropper-crop'
export type { ImageCropperShape } from './image-cropper-parts'
export type { ImageCropperWords } from './image-cropper-words'

interface CroppedImageProps {
  source?: ImageSourcePropType
  picture?: ReactNode
  photoRatio?: number
  value?: ImageCrop | undefined
  shape?: ImageCropperShape
  label?: string
  style?: StyleProp<ViewStyle>
}

// Closer is to the right in every language, as on a volume bar.
const LEFT_TO_RIGHT: ViewStyle = { direction: 'ltr' }

export function ImageCropper(settings: ImageCropperProps) {
  const { disabled = false, style } = settings
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.outside, disabled && styles.disabled, style]}>
      <CropperStage
        {...settings}
        lockedStageStyle={styles.lockedStage}
        stageStyle={styles.stage}
        Tools={CropperTools}
        waitingStyle={styles.waiting}
        wholeStyle={styles.whole}
      />
    </View>
  )
}

// Under the photo: turning in one row, coming closer in the other.
function CropperTools({
  words,
  isLocked,
  fineTurn,
  zoom,
  maxZoom,
  canStartOver,
  addQuarterTurn,
  changeFineTurn,
  zoomTo,
  startOver,
  setIsToolHeld,
}: CropperToolsState) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View style={styles.tools}>
      <View style={styles.toolRow}>
        <CropButton
          disabled={isLocked}
          label={words.quarterTurn}
          onPress={addQuarterTurn}
        >
          <QuarterTurnSign ink={design.foreground} />
        </CropButton>
        <TurnRuler
          amount={fineTurn}
          disabled={isLocked}
          label={words.turn}
          onAmountChange={changeFineTurn}
          onHeldChange={setIsToolHeld}
        />
        <CropButton
          disabled={canStartOver == false}
          label={words.reset}
          onPress={startOver}
        >
          <UndoIcon color="foreground" height={18} width={18} />
        </CropButton>
      </View>

      <View
        dir="ltr"
        style={[styles.toolRow, Platform.OS != 'web' && LEFT_TO_RIGHT]}
      >
        <ZoomSign name="minus" />
        <ZoomBar
          amount={zoom}
          disabled={isLocked}
          label={words.zoom}
          maxZoom={maxZoom}
          onAmountChange={zoomTo}
          onHeldChange={setIsToolHeld}
        />
        <ZoomSign name="plus" />
      </View>
    </View>
  )
}

// The whole photo, shown through the crop. For a preview before anything is cut.
export function CroppedImage({
  source,
  picture,
  photoRatio,
  value = WHOLE_PHOTO,
  shape = 'rectangle',
  label,
  style,
}: CroppedImageProps) {
  const styles = useStyles(createStyles)
  const { knownRatio, readLoadedRatio } = usePhotoRatio(source, photoRatio)
  const usedRatio = knownRatio ?? 1
  const frameRatio = readCropRatio(value, usedRatio)
  const shapes = {
    photoRatio: usedRatio,
    frameRatio,
    maxZoom: Number.POSITIVE_INFINITY,
  }

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="image"
      accessible={label != null}
      style={[
        styles.cropped,
        { aspectRatio: frameRatio },
        shape == 'circle' && styles.round,
        knownRatio == null && styles.waiting,
        style,
      ]}
    >
      <CropPhoto
        frameShare={1}
        onLoad={readLoadedRatio}
        picture={picture}
        shapes={shapes}
        source={source}
        stageRatio={frameRatio}
        view={readViewOfCrop(value, shapes)}
      />
    </View>
  )
}

function QuarterTurnSign({ ink }: { ink: string }) {
  return (
    <Svg fill="none" height={20} viewBox="0 0 24 24" width={20}>
      <Rect
        height={10.5}
        rx={2}
        stroke={ink}
        strokeWidth={1.6}
        width={12}
        x={3.5}
        y={10}
      />
      <Path
        d="M9 5.5h6.5a4.5 4.5 0 0 1 4.5 4.5v4M11.4 3L8.8 5.5l2.6 2.5"
        stroke={ink}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
    </Svg>
  )
}

const WHOLE_PHOTO: ImageCrop = { x: 0, y: 0, width: 1, height: 1, turn: 0 }

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      gap: design.dialogGap,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    stage: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.viewerBackground,
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    // A photo that can't move lets the finger scroll the page.
    lockedStage: {
      cursor: 'auto',
      ...scrollsUpAndDown,
    },
    whole: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
    },
    waiting: {
      opacity: 0,
    },
    cropped: {
      overflow: 'hidden',
    },
    round: {
      borderRadius: 9999,
    },
    tools: {
      gap: 8,
    },
    toolRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
  })

  return styles
}

prepareStyles(createStyles)
