import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  Image,
  type ImageLoadEvent,
  type ImageSourcePropType,
  StyleSheet,
  View,
} from 'react-native'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import {
  type CropShapes,
  type CropView,
  isSameView,
  mixViews,
  placePhoto,
  readCoverShare,
} from './image-cropper-crop'

export interface CropPicture {
  source?: ImageSourcePropType | undefined
  picture?: ReactNode
}

interface CropPhotoProps extends CropPicture {
  view: CropView
  shapes: CropShapes
  frameShare: number
  stageRatio: number
  onLoad?: (event: ImageLoadEvent) => void
}

interface ViewTarget {
  target: CropView
  shapes: CropShapes
  isHeld: boolean
}

interface Glide {
  from: CropView
  to: CropView
  share: number
}

const GLIDE_MILLISECONDS = 280

// Phones keep only as many pixels as the photo is large before it is scaled.
// Twice the size keeps it sharp when it comes closer.
const DETAIL = 2

export function CropPhoto({
  source,
  picture,
  view,
  shapes,
  frameShare,
  stageRatio,
  onLoad,
}: CropPhotoProps) {
  const place = placePhoto(view, shapes)
  const widthShare = readCoverShare(shapes) * frameShare * DETAIL
  const heightShare = (widthShare / shapes.photoRatio) * stageRatio

  const spot = {
    width: writePercent(widthShare),
    height: writePercent(heightShare),
    start: writePercent((1 - widthShare) / 2),
    top: writePercent((1 - heightShare) / 2),
    transform: [
      { translateX: writePercent(place.moveXShare / DETAIL) },
      { translateY: writePercent(place.moveYShare / DETAIL) },
      { rotate: `${place.turn}deg` },
      { scale: place.zoom / DETAIL },
    ],
  }

  return (
    <View pointerEvents="none" style={[looks.photo, spot]}>
      {picture}

      {source != null && picture == null && (
        <Image
          accessible={false}
          onLoad={onLoad}
          source={source}
          style={looks.image}
        />
      )}
    </View>
  )
}

// A held photo is where the finger puts it. Everything else glides there.
export function useGlidingView({ target, shapes, isHeld }: ViewTarget) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [progress] = useState(function createProgress() {
    return new Animated.Value(1)
  })
  const [glide, setGlide] = useState<Glide>({
    from: target,
    to: target,
    share: 1,
  })

  const shownView = mixViews(glide, shapes)
  const { to } = glide
  const hasNewTarget = isSameView(to, target) == false

  if (hasNewTarget) {
    setGlide({ from: shownView, to: target, share: readFirstShare() })
  }

  function readFirstShare() {
    if (isHeld || isMotionReduced) {
      return 1
    }

    return 0
  }

  useEffect(
    function glideToTarget() {
      if (isHeld || isMotionReduced) {
        return
      }

      const listener = progress.addListener(function showShare({ value }) {
        setGlide(function moveOn(current) {
          if (current.to != to || current.share == 1) {
            return current
          }

          return { ...current, share: value }
        })
      })

      const gliding = Animated.timing(progress, {
        toValue: 1,
        duration: GLIDE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      })

      progress.setValue(0)
      gliding.start()

      return function stopGliding() {
        gliding.stop()
        progress.removeListener(listener)
      }
    },
    [to, isHeld, isMotionReduced, progress, timeScale],
  )

  return shownView
}

export function writePercent(share: number): `${number}%` {
  return `${Math.round(share * 1000000) / 10000}%`
}

const looks = StyleSheet.create({
  photo: {
    position: 'absolute',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'stretch',
  },
})
