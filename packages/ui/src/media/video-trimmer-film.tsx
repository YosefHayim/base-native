import { type ReactNode, useMemo } from 'react'
import {
  Image,
  type ImageSourcePropType,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import {
  listFrameTimes,
  pickNearestPicture,
  readShare,
  type TrimRange,
} from './video-trimmer-rules'

interface FilmProps {
  duration: number
  // How wide the film is, or 0 before it is known.
  width: number
  range: TrimRange
  frames: readonly ImageSourcePropType[]
  renderFrame: ((seconds: number) => ReactNode) | undefined
}

export const FILM_HEIGHT = 56

// A little narrower than high, so enough of them fit on a phone.
const PICTURE_WIDTH = 42

// Before the width is known. Every picture takes its share of the film, so
// another number later moves nothing.
const FIRST_COUNT = 7

export function Film({
  duration,
  width,
  range,
  frames,
  renderFrame,
}: FilmProps) {
  const looks = useLooks(describeLooks)
  const pictureCount = pickPictureCount(width)

  // The handles move many times a second, the pictures below them never do.
  const pictures = useMemo(
    function drawPictures() {
      if (duration <= 0) {
        return null
      }

      return listFrameTimes(duration, pictureCount).map(
        function drawPicture(seconds) {
          const share = readShare(seconds, duration)
          const picture = pickNearestPicture(frames, share)

          return (
            <View key={seconds} style={looks.picture}>
              {renderFrame?.(seconds)}
              {renderFrame == null && picture != null && (
                <Image
                  accessible={false}
                  resizeMode="cover"
                  source={picture}
                  style={looks.image}
                />
              )}
            </View>
          )
        },
      )
    },
    [duration, frames, looks, pictureCount, renderFrame],
  )

  const cutBefore: ViewStyle = {
    start: 0,
    width: writePercent(readShare(range.start, duration)),
  }
  const cutAfter: ViewStyle = {
    end: 0,
    width: writePercent(1 - readShare(range.end, duration)),
  }

  if (duration <= 0) {
    return (
      <View
        aria-hidden={true}
        style={[looks.film, looks.roundStart, looks.roundEnd]}
      />
    )
  }

  const isStartCut = range.start > 0
  const isEndCut = range.end < duration

  return (
    <View
      aria-hidden={true}
      style={[
        looks.film,
        isStartCut && looks.roundStart,
        isEndCut && looks.roundEnd,
      ]}
    >
      {pictures}
      <View style={[looks.cut, cutBefore]} />
      <View style={[looks.cut, cutAfter]} />
    </View>
  )
}

export function writePercent(share: number): `${number}%` {
  return `${Math.round(share * 1000000) / 10000}%`
}

function pickPictureCount(width: number): number {
  if (width == 0) {
    return FIRST_COUNT
  }

  return Math.max(Math.round(width / PICTURE_WIDTH), 1)
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    film: {
      height: FILM_HEIGHT,
      flexDirection: 'row',
      overflow: 'hidden',
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
      pointerEvents: 'none',
    },
    // A side that a handle stands against stays straight.
    roundStart: {
      borderTopStartRadius: design.radiusMedium,
      borderBottomStartRadius: design.radiusMedium,
    },
    roundEnd: {
      borderTopEndRadius: design.radiusMedium,
      borderBottomEndRadius: design.radiusMedium,
    },
    picture: {
      flex: 1,
      overflow: 'hidden',
    },
    image: {
      width: '100%',
      height: '100%',
    },
    // What is left out fades toward the page, and stays readable.
    cut: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      backgroundColor: design.background,
      opacity: 0.68,
    },
  })

  return looks
}

prepareLooks(describeLooks)
