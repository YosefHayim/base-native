import { StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { RefreshIcon } from '../icons/single/refresh-glyph'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  Blink,
  type CameraCaptureProps,
  CameraCornerButton,
  GridSwitch,
  ModeRow,
  useCameraCapture,
} from './camera-capture-parts'
import { CameraShutter, SHUTTER_SIDE } from './camera-capture-shutter'
import { formatFilmedTime } from './camera-capture-zoom'
import { CameraZoomBar } from './camera-capture-zoom-bar'

export type { CameraCaptureMode } from './camera-capture-parts'
export type { CameraCaptureWords } from './camera-capture-words'
export type { CameraZoomStep } from './camera-capture-zoom'

export function CameraCapture(settings: CameraCaptureProps) {
  const {
    children,
    holdToFilm = true,
    onFlip,
    lastPicture,
    onLastPicturePress,
    disabled = false,
    style,
    entrance,
  } = settings
  const camera = useCameraCapture(settings)
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { words, isRecording, zoomSteps } = camera

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <View style={styles.picture}>
        <View style={styles.fill}>{children}</View>

        {camera.isGridShown && <GridLines />}

        <Blink count={camera.pictureCount} style={[styles.fill, styles.dark]} />

        <View pointerEvents="box-none" style={styles.top}>
          {isRecording && (
            <View style={styles.clock}>
              <View style={styles.clockDot} />
              <Text style={styles.clockWords}>
                {formatFilmedTime(camera.filmedSeconds)}
              </Text>
            </View>
          )}

          <GridSwitch
            isOn={camera.isGridShown}
            label={words.grid}
            onPress={camera.switchGrid}
            onStyle={styles.gridButtonOn}
            style={styles.gridButton}
          >
            <GridMark isOn={camera.isGridShown} />
          </GridSwitch>
        </View>

        {zoomSteps.length > 1 && (
          <View pointerEvents="box-none" style={styles.zoom}>
            <CameraZoomBar
              disabled={disabled}
              label={words.zoom}
              onPlaceChange={camera.changeZoomPlace}
              place={camera.zoomPlace}
              steps={zoomSteps}
            />
          </View>
        )}
      </View>

      <View style={styles.panel}>
        <ModeRow
          chosenId={camera.chosenModeId}
          chosenWordsStyle={styles.chosenModeWords}
          disabled={disabled || isRecording}
          hidden={isRecording}
          hiddenStyle={styles.hidden}
          label={words.modes}
          lineStyle={styles.modeLine}
          modes={camera.modes}
          modeStyle={styles.mode}
          onChoose={camera.changeMode}
          style={styles.modes}
          wordsStyle={styles.modeWords}
        />

        <View style={styles.buttons}>
          <View style={styles.side}>
            {lastPicture != null && lastPicture != false && (
              <CameraCornerButton
                disabled={onLastPicturePress == null}
                label={words.lastPicture}
                onPress={onLastPicturePress}
                style={styles.last}
              >
                <Entrance
                  key={camera.pictureCount}
                  preset="pop"
                  style={styles.fill}
                >
                  {lastPicture}
                </Entrance>
              </CameraCornerButton>
            )}
          </View>

          <CameraShutter
            canHoldToFilm={holdToFilm && camera.isFilmMode == false}
            disabled={disabled}
            films={camera.isFilmMode}
            label={camera.shutterLabel}
            holdLabel={words.startFilming}
            onCapture={camera.takePicture}
            onRecordingChange={camera.changeRecording}
            onZoomPlaceChange={camera.changeZoomPlace}
            recording={isRecording}
            timeShare={camera.timeShare}
            zoomPlace={camera.zoomPlace}
            zoomStepCount={zoomSteps.length}
          />

          <View style={styles.side}>
            {onFlip != null && isRecording == false && (
              <CameraCornerButton
                disabled={disabled}
                label={words.flip}
                onPress={onFlip}
                pressedStyle={styles.cornerPressed}
                style={styles.corner}
              >
                <RefreshIcon color={design.viewerInk} width={22} />
              </CameraCornerButton>
            )}
          </View>
        </View>
      </View>
    </Entrance>
  )
}

function GridLines() {
  const styles = useStyles(createStyles)

  return (
    <View pointerEvents="none" style={styles.fill}>
      <View style={[styles.standingLine, styles.firstAcross]} />
      <View style={[styles.standingLine, styles.secondAcross]} />
      <View style={[styles.lyingLine, styles.firstDown]} />
      <View style={[styles.lyingLine, styles.secondDown]} />
    </View>
  )
}

interface GridMarkProps {
  isOn: boolean
}

function GridMark({ isOn }: GridMarkProps) {
  const design = useDesign()

  let ink = design.viewerInk

  if (isOn) {
    ink = design.viewerBackground
  }

  return (
    <Svg fill="none" height={20} viewBox="0 0 20 20" width={20}>
      <Path
        d="M7.200 3v14M12.800 3v14M3 7.200h14M3 12.800h14"
        stroke={ink}
        strokeLinecap="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

const CORNER_SIDE = 48

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.viewerBackground,
      userSelect: 'none',
    },
    picture: {
      flexGrow: 1,
      flexShrink: 1,
      width: '100%',
      aspectRatio: 3 / 4,
      overflow: 'hidden',
      backgroundColor: design.viewerControl,
    },
    fill: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    dark: {
      backgroundColor: design.viewerBackground,
    },
    standingLine: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 1,
      backgroundColor: design.viewerInk,
      opacity: 0.45,
    },
    lyingLine: {
      position: 'absolute',
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: design.viewerInk,
      opacity: 0.45,
    },
    firstAcross: {
      start: '33.333%',
    },
    secondAcross: {
      start: '66.666%',
    },
    firstDown: {
      top: '33.333%',
    },
    secondDown: {
      top: '66.666%',
    },
    top: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      minHeight: CORNER_SIDE + 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    clock: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      height: 30,
      paddingHorizontal: 12,
      borderRadius: 15,
      backgroundColor: design.destructive,
    },
    clockDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: design.destructiveForeground,
    },
    clockWords: {
      color: design.destructiveForeground,
      fontSize: 14,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    gridButton: {
      outlineColor: design.viewerInk,
      position: 'absolute',
      top: 10,
      end: 10,
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 22,
      backgroundColor: design.viewerControl,
    },
    gridButtonOn: {
      backgroundColor: design.viewerInk,
    },
    zoom: {
      position: 'absolute',
      bottom: 12,
      start: 0,
      end: 0,
      alignItems: 'center',
    },
    panel: {
      gap: 8,
      paddingTop: 6,
      paddingBottom: 18,
    },
    modes: {
      height: 40,
      overflow: 'hidden',
      alignItems: 'center',
    },
    hidden: {
      opacity: 0,
    },
    modeLine: {
      height: '100%',
      flexDirection: 'row',
    },
    mode: {
      height: '100%',
      justifyContent: 'center',
      paddingHorizontal: 12,
      outlineColor: design.viewerInk,
      outlineOffset: -4,
    },
    modeWords: {
      color: design.viewerInk,
      fontSize: 14,
      fontWeight: '600',
      opacity: 0.62,
    },
    chosenModeWords: {
      opacity: 1,
    },
    buttons: {
      minHeight: SHUTTER_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
    },
    side: {
      width: CORNER_SIDE,
      height: CORNER_SIDE,
    },
    last: {
      outlineColor: design.viewerInk,
      flex: 1,
      overflow: 'hidden',
      borderRadius: 12,
      borderCurve: 'continuous',
      backgroundColor: design.viewerControl,
    },
    corner: {
      outlineColor: design.viewerInk,
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: CORNER_SIDE / 2,
      backgroundColor: design.viewerControl,
    },
    cornerPressed: {
      backgroundColor: design.viewerControlPressed,
    },
  })

  return styles
}

prepareStyles(createStyles)
