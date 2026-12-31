import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useMarkerChoices } from '../../hooks/use-marker-choices'
import { MovingMarker } from '../../motion/moving-marker'
import { Text } from '../../words-and-labels/text/text'
import { type TrimHandle, type TrimRange, writeTime } from './rules'
import type { VideoTrimmerWords } from './words'

interface FrameStepsProps {
  range: TrimRange
  chosenHandle: TrimHandle
  disabled: boolean
  words: VideoTrimmerWords
  onChoose: (handle: TrimHandle) => void
  onStep: (frames: 1 | -1) => void
}

interface StepButtonProps {
  direction: 'earlier' | 'later'
  label: string
  disabled: boolean
  onPress: () => void
}

const HANDLES: readonly TrimHandle[] = ['start', 'end']

// Choose an end, then move it one frame at a time. A finger alone can't hit a
// frame of a long video.
export function FrameSteps({
  range,
  chosenHandle,
  disabled,
  words,
  onChoose,
  onStep,
}: FrameStepsProps) {
  const styles = useStyles(createStyles)
  const marker = useMarkerChoices({
    value: chosenHandle,
    onChoose: function chooseByName(name) {
      if (name == 'start' || name == 'end') {
        onChoose(name)
      }
    },
  })

  function goEarlier() {
    onStep(-1)
  }

  function goLater() {
    onStep(1)
  }

  function showChoice(handle: TrimHandle) {
    const { onLayout, onPress, onPressIn, onPressOut } =
      marker.readChoiceEvents(handle)
    const time = writeTime(range[handle])

    return (
      <Pressable
        accessibilityLabel={`${words[handle]} ${time}`}
        accessibilityRole="radio"
        aria-checked={handle == chosenHandle}
        disabled={disabled}
        key={handle}
        onLayout={onLayout}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={styles.choice}
      >
        <Text numberOfLines={1} style={styles.name}>
          {words[handle]}
        </Text>
        <Text
          numberOfLines={1}
          style={[
            styles.time,
            handle == marker.shownValue && styles.chosenTime,
          ]}
        >
          {time}
        </Text>
      </Pressable>
    )
  }

  return (
    <View style={styles.row}>
      <StepButton
        direction="earlier"
        disabled={disabled}
        label={words.frameEarlier}
        onPress={goEarlier}
      />

      <View
        accessibilityLabel={words.chooseHandle}
        accessibilityRole="radiogroup"
        style={styles.choices}
      >
        {marker.goal != null && (
          <MovingMarker
            goal={marker.goal}
            onMove={marker.followMarker}
            radius={PLATE_RADIUS}
            thickness={marker.thickness}
          />
        )}

        {HANDLES.map(showChoice)}
      </View>

      <StepButton
        direction="later"
        disabled={disabled}
        label={words.frameLater}
        onPress={goLater}
      />
    </View>
  )
}

function StepButton({ direction, label, disabled, onPress }: StepButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  let outline = 'M12.5 5l-5 5 5 5M15.5 5v10'

  if (direction == 'later') {
    outline = 'M7.5 5l5 5-5 5M4.5 5v10'
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.step, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={pickLook}
    >
      <Svg fill="none" height={20} viewBox="0 0 20 20" width={20}>
        <Path
          d={outline}
          stroke={design.foreground}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.6}
        />
      </Svg>
    </Pressable>
  )
}

const PLATE_RADIUS = 9

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Wide enough for both times. With less room it goes below the play button.
    row: {
      flexGrow: 1,
      flexBasis: 222,
      flexDirection: 'row',
      alignItems: 'center',
    },
    choices: {
      flex: 1,
      flexDirection: 'row',
      padding: 3,
      borderRadius: PLATE_RADIUS + 3,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    choice: {
      flex: 1,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: PLATE_RADIUS,
      cursor: 'pointer',
    },
    name: {
      color: design.mutedForeground,
      fontSize: 11,
      fontWeight: '500',
      lineHeight: 14,
    },
    time: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      lineHeight: 18,
    },
    chosenTime: {
      color: design.foreground,
    },
    step: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    pressed: {
      backgroundColor: design.secondary,
    },
  })

  return styles
}

prepareStyles(createStyles)
