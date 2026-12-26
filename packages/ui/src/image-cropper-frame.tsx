import { useEffect, useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { writePercent } from './image-cropper-photo'
import { canUseNativeDriver } from './native-driver'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

interface FrameSize {
  isCircle: boolean
  frameWidthShare: number
  frameHeightShare: number
  stageRatio: number
}

interface CropFrameProps extends FrameSize {
  isMoving: boolean
}

const STAGE_UNITS = 1000
const RESTING_VEIL = 0.66
const MOVING_VEIL = 0.4
const FADE_MILLISECONDS = 180
const CORNER_SIDE = 20
const CORNER_WIDTH = 3

export function CropFrame({ isMoving, ...frameSize }: CropFrameProps) {
  const { isCircle, frameWidthShare, frameHeightShare, stageRatio } = frameSize
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const guides = useFade(isMoving)

  const veil = guides.interpolate({
    inputRange: [0, 1],
    outputRange: [RESTING_VEIL, MOVING_VEIL],
  })

  const spot = {
    width: writePercent(frameWidthShare),
    height: writePercent(frameHeightShare),
    start: writePercent((1 - frameWidthShare) / 2),
    top: writePercent((1 - frameHeightShare) / 2),
  }

  return (
    <View pointerEvents="none" style={looks.whole}>
      <Animated.View style={[looks.whole, { opacity: veil }]}>
        <Svg
          height="100%"
          viewBox={`0 0 ${STAGE_UNITS} ${STAGE_UNITS / stageRatio}`}
          width="100%"
        >
          <Path
            d={drawVeil(frameSize)}
            fill={theme.viewerBackground}
            fillRule="evenodd"
          />
        </Svg>
      </Animated.View>

      <View style={[looks.frame, spot]}>
        <Animated.View
          style={[looks.guides, isCircle && looks.round, { opacity: guides }]}
        >
          <View style={[looks.lineAcross, looks.firstThirdDown]} />
          <View style={[looks.lineAcross, looks.secondThirdDown]} />
          <View style={[looks.lineDown, looks.firstThirdAcross]} />
          <View style={[looks.lineDown, looks.secondThirdAcross]} />
        </Animated.View>

        <View style={[looks.edge, isCircle && looks.round]} />

        {isCircle == false && (
          <>
            <View style={[looks.corner, looks.topStart]} />
            <View style={[looks.corner, looks.topEnd]} />
            <View style={[looks.corner, looks.bottomStart]} />
            <View style={[looks.corner, looks.bottomEnd]} />
          </>
        )}
      </View>
    </View>
  )
}

function useFade(isShown: boolean) {
  const isMotionReduced = useReducedMotion()
  const [fade] = useState(function createFade() {
    return new Animated.Value(0)
  })

  useEffect(
    function fadeInOrOut() {
      const fading = Animated.timing(fade, {
        toValue: Number(isShown),
        duration: pickMotionMilliseconds(isMotionReduced, FADE_MILLISECONDS),
        useNativeDriver: canUseNativeDriver(),
      })

      fading.start()
    },
    [fade, isShown, isMotionReduced],
  )

  return fade
}

// The whole stage with the frame cut out of it.
function drawVeil({
  isCircle,
  frameWidthShare,
  frameHeightShare,
  stageRatio,
}: FrameSize) {
  const stageHeight = STAGE_UNITS / stageRatio
  const width = STAGE_UNITS * frameWidthShare
  const height = stageHeight * frameHeightShare
  const left = (STAGE_UNITS - width) / 2
  const top = (stageHeight - height) / 2
  const stage = `M0 0H${STAGE_UNITS}V${stageHeight}H0Z`

  if (isCircle) {
    const radius = width / 2
    const half = `a${radius} ${radius} 0 0 1`

    return `${stage}M${left} ${stageHeight / 2}${half} ${width} 0${half} ${-width} 0Z`
  }

  return `${stage}M${left} ${top}h${width}v${height}h${-width}Z`
}

function describeLooks(theme: Theme) {
  const cornerPlace = 1 - CORNER_WIDTH

  const looks = StyleSheet.create({
    whole: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    frame: {
      position: 'absolute',
    },
    guides: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
    },
    round: {
      borderRadius: 9999,
    },
    edge: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderWidth: 1,
      borderColor: theme.viewerInk,
    },
    lineAcross: {
      position: 'absolute',
      start: 0,
      end: 0,
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.viewerInk,
    },
    lineDown: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: StyleSheet.hairlineWidth,
      backgroundColor: theme.viewerInk,
    },
    firstThirdDown: {
      top: '33.33%',
    },
    secondThirdDown: {
      top: '66.67%',
    },
    firstThirdAcross: {
      start: '33.33%',
    },
    secondThirdAcross: {
      start: '66.67%',
    },
    corner: {
      position: 'absolute',
      width: CORNER_SIDE,
      height: CORNER_SIDE,
      borderColor: theme.viewerInk,
    },
    topStart: {
      top: cornerPlace,
      start: cornerPlace,
      borderTopWidth: CORNER_WIDTH,
      borderStartWidth: CORNER_WIDTH,
    },
    topEnd: {
      top: cornerPlace,
      end: cornerPlace,
      borderTopWidth: CORNER_WIDTH,
      borderEndWidth: CORNER_WIDTH,
    },
    bottomStart: {
      bottom: cornerPlace,
      start: cornerPlace,
      borderBottomWidth: CORNER_WIDTH,
      borderStartWidth: CORNER_WIDTH,
    },
    bottomEnd: {
      bottom: cornerPlace,
      end: cornerPlace,
      borderBottomWidth: CORNER_WIDTH,
      borderEndWidth: CORNER_WIDTH,
    },
  })

  return looks
}

prepareLooks(describeLooks)
