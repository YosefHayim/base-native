import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  Image,
  type ImageLoadEvent,
  type ImageSourcePropType,
  type ImageStyle,
  StyleSheet,
  View,
} from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { tellLoadedSize } from '../loaded-picture-size'
import {
  hasSize,
  type PictureFit,
  type PicturePoint,
  type PictureSize,
  pickArrivalMilliseconds,
  placePicture,
} from './rules'

// Fits every image component, and a plain View as well.
type ImagePlace = Pick<
  ImageStyle,
  'position' | 'start' | 'top' | 'width' | 'height'
>

// What the app's own image component gets, such as the one of expo-image.
export interface PictureImage {
  source: ImageSourcePropType
  style: ImagePlace
  fit: PictureFit
  // With the size of the file, the point in focus can be kept in sight.
  onLoad: (size?: PictureSize) => void
  onError: () => void
}

export interface PictureLook {
  box: PictureSize | null
  fit: PictureFit
  focus: PicturePoint
  zoom: number
}

interface PreviewLayerProps {
  source: ImageSourcePropType
  look: PictureLook
}

interface PictureLayerProps extends PreviewLayerProps {
  renderImage: ((image: PictureImage) => ReactNode) | undefined
  onLoad: () => void
  onError: () => void
  // The picture stands there completely, so what is below it can go.
  onLanded: () => void
}

const PREVIEW_BLUR = 14
const ARRIVAL_GROWTH = 1.03

export function PictureLayer({
  source,
  look,
  renderImage,
  onLoad,
  onError,
  onLanded,
}: PictureLayerProps) {
  const timeScale = useTimeScale()
  const askedAt = useRef<number | null>(null)
  const hasArrived = useRef(false)
  const [fileSize, setFileSize] = useState(readSourceSize(source))
  const arrival = useAnimatedValue(0)

  useEffect(function rememberStart() {
    askedAt.current = Date.now()
  }, [])

  function readWaitedMilliseconds() {
    if (askedAt.current == null) {
      return 0
    }

    return Date.now() - askedAt.current
  }

  function arrive(size?: PictureSize) {
    if (size != null && hasSize(size)) {
      setFileSize(size)
    }

    // A phone may load the same file again when the box changes.
    if (hasArrived.current) {
      return
    }

    hasArrived.current = true
    onLoad()

    const duration =
      pickArrivalMilliseconds(readWaitedMilliseconds()) * timeScale

    if (duration == 0) {
      arrival.setValue(1)
      onLanded()
      return
    }

    const arriving = Animated.timing(arrival, {
      toValue: 1,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: canUseNativeDriver(),
    })

    arriving.start(onLanded)
  }

  const scale = arrival.interpolate({
    inputRange: [0, 1],
    outputRange: [ARRIVAL_GROWTH, 1],
  })

  return (
    <Animated.View
      style={[styles.layer, { opacity: arrival, transform: [{ scale }] }]}
    >
      <AnyImage
        fit={look.fit}
        onError={onError}
        onLoad={arrive}
        renderImage={renderImage}
        source={source}
        style={describePlace(look, fileSize)}
      />
    </Animated.View>
  )
}

interface AnyImageProps extends PictureImage {
  renderImage: ((image: PictureImage) => ReactNode) | undefined
}

function AnyImage({ renderImage, ...image }: AnyImageProps) {
  if (renderImage == null) {
    return <PhoneImage {...image} />
  }

  return renderImage(image)
}

// A tiny version of the picture, so soft that its few pixels don't show.
export function PreviewLayer({ source, look }: PreviewLayerProps) {
  const [fileSize, setFileSize] = useState(readSourceSize(source))

  function rememberSize(event: ImageLoadEvent) {
    tellLoadedSize({ event, source, onSize: setFileSize })
  }

  const place = describePlace(look, fileSize)

  // A blur fades out at its edges. The same picture below it fills them.
  return (
    <>
      <View style={styles.layer}>
        <Image
          accessible={false}
          resizeMode={look.fit}
          source={source}
          style={place}
        />
      </View>
      <View style={[styles.layer, styles.preview]}>
        <Image
          accessible={false}
          blurRadius={PREVIEW_BLUR}
          onLoad={rememberSize}
          resizeMode={look.fit}
          source={source}
          style={place}
        />
      </View>
    </>
  )
}

function PhoneImage({ source, style, fit, onLoad, onError }: PictureImage) {
  function tellSize(event: ImageLoadEvent) {
    tellLoadedSize({
      event,
      source,
      onSize: function passOn(size) {
        onLoad(size ?? undefined)
      },
    })
  }

  return (
    <Image
      accessible={false}
      onError={onError}
      onLoad={tellSize}
      resizeMode={fit}
      source={source}
      style={style}
    />
  )
}

// The address often brings the size of the file. If not, the loaded file does.
export function readSourceSize(
  source: ImageSourcePropType | null,
): PictureSize | null {
  if (source == null || typeof source != 'object' || Array.isArray(source)) {
    return null
  }

  if ('width' in source == false || 'height' in source == false) {
    return null
  }

  const size = { width: source.width ?? 0, height: source.height ?? 0 }

  if (hasSize(size)) {
    return size
  }

  return null
}

// Without both sizes the picture fills the box, around its middle.
function describePlace(look: PictureLook, fileSize: PictureSize | null) {
  const { box } = look

  if (hasSize(box) == false || hasSize(fileSize) == false) {
    return styles.whole
  }

  const place = placePicture({ ...look, box, picture: fileSize })

  return {
    position: 'absolute',
    start: place.left,
    top: place.top,
    width: place.width,
    height: place.height,
  } as const
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  // The blur makes the edges see-through, and this pushes them out of the box.
  preview: {
    transform: [{ scale: 1.12 }],
  },
  whole: {
    width: '100%',
    height: '100%',
  },
})
