import { StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { TOUCH_SIDE } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  DictationBox,
  type DictationButtonProps,
  DictationDrawing,
  DictationLight,
  DictationPress,
  DictationVoice,
  DictationWaves,
} from './dictation-button-parts'

export function DictationButton(settings: DictationButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <DictationBox
      {...settings}
      boxStyle={styles.outside}
      snugStyle={styles.snug}
      snugWidth={readSnugWidth(design)}
    >
      <DictationWaves
        largestScale={LARGEST_WAVE}
        opacity={WAVES_OPACITY}
        style={styles.waves}
      />

      <DictationPress disabledStyle={styles.disabled} style={styles.button}>
        <DictationLight style={styles.lit} />

        <View pointerEvents="none" style={styles.microphone}>
          <DictationDrawing>
            {function drawMicrophone({ isListening }) {
              let ink = design.mutedForeground

              if (isListening) {
                ink = design.primaryForeground
              }

              return (
                <>
                  <Svg
                    fill="none"
                    height={ICON_SIZE}
                    viewBox="0 0 24 24"
                    width={ICON_SIZE}
                  >
                    <Path
                      d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"
                      stroke={ink}
                      strokeLinecap="round"
                      strokeWidth={1.5}
                    />
                  </Svg>

                  <View style={[styles.capsule, { borderColor: ink }]}>
                    <DictationVoice
                      height={CAPSULE_HEIGHT}
                      style={[styles.voice, { backgroundColor: ink }]}
                    />
                  </View>
                </>
              )
            }}
          </DictationDrawing>
        </View>
      </DictationPress>
    </DictationBox>
  )
}

const LARGEST_WAVE = 1.55
const WAVES_OPACITY = 0.14
const ICON_SIZE = 22

// The head of the microphone, in the measures of the drawing around it.
const DRAWING_SCALE = ICON_SIZE / 24
const CAPSULE_WIDTH = 7.5 * DRAWING_SCALE
const CAPSULE_HEIGHT = 12.5 * DRAWING_SCALE

// Beside text the empty rim of the button may lie over what is around it.
const SNUG_RIM = 7

function readTouchArea(design: Design): number {
  return Math.max(TOUCH_SIDE, design.controlHeight)
}

function readSnugWidth(design: Design): number {
  return readTouchArea(design) - SNUG_RIM * 2
}

function createStyles(design: Design) {
  const touchArea = readTouchArea(design)
  const circleInset = (touchArea - design.controlHeight) / 2

  const styles = StyleSheet.create({
    outside: {
      width: touchArea,
      height: touchArea,
    },
    snug: {
      alignItems: 'center',
    },
    waves: {
      position: 'absolute',
      top: circleInset,
      start: circleInset,
      width: design.controlHeight,
      height: design.controlHeight,
      borderRadius: design.controlHeight / 2,
      backgroundColor: design.primary,
    },
    button: {
      width: touchArea,
      height: touchArea,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: touchArea / 2,
      userSelect: 'none',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    lit: {
      position: 'absolute',
      top: circleInset,
      start: circleInset,
      width: design.controlHeight,
      height: design.controlHeight,
      borderRadius: design.controlHeight / 2,
      backgroundColor: design.primary,
    },
    microphone: {
      width: ICON_SIZE,
      height: ICON_SIZE,
    },
    capsule: {
      position: 'absolute',
      top: 2.75 * DRAWING_SCALE,
      start: (ICON_SIZE - CAPSULE_WIDTH) / 2,
      width: CAPSULE_WIDTH,
      height: CAPSULE_HEIGHT,
      overflow: 'hidden',
      borderWidth: 1.5 * DRAWING_SCALE,
      borderRadius: CAPSULE_WIDTH / 2,
    },
    voice: {
      width: '100%',
      height: '100%',
    },
  })

  return styles
}

prepareStyles(createStyles)
