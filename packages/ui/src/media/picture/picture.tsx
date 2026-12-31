import { type ReactNode, useState } from 'react'
import {
  type ImageSourcePropType,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { Skeleton } from '../../feedback/skeleton/skeleton'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { type PictureSource, useAskedPicture } from '../use-asked-picture'
import { BrokenPicture } from './broken'
import {
  type PictureImage,
  PictureLayer,
  PreviewLayer,
  readSourceSize,
} from './layer'
import {
  hasSize,
  type PictureFit,
  type PicturePoint,
  type PictureSize,
} from './rules'
import { englishPictureWords, type PictureWords } from './words'

export type {
  PictureFit,
  PictureImage,
  PicturePoint,
  PictureSize,
  PictureSource,
}

interface PictureProps {
  source: PictureSource
  // What a screen reader says. Empty for a picture that only decorates.
  label: string
  // Width divided by height.
  ratio?: number
  fit?: PictureFit
  focus?: PicturePoint
  zoom?: number
  preview?: ImageSourcePropType
  previewColor?: string
  renderImage?: (image: PictureImage) => ReactNode
  onLoad?: () => void
  onError?: () => void
  words?: SomeWords<PictureWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Picture({
  source,
  label,
  ratio,
  fit = 'cover',
  focus = MIDDLE,
  zoom = 1,
  preview,
  previewColor,
  renderImage,
  onLoad,
  onError,
  words: passedWords,
  style,
  entrance,
}: PictureProps) {
  const styles = useStyles(createStyles)
  const words = useWords('picture', englishPictureWords, passedWords)
  const [box, setBox] = useState<PictureSize | null>(null)
  const asked = useAskedPicture({ source, box, zoom })
  const { askedPicture, keptPicture, attempt, isBroken } = asked

  const look = { box, fit, focus, zoom }
  const isWaiting = isBroken == false && asked.isLanded == false
  const showsPulse = isWaiting && preview == null && previewColor == null

  function measureBox(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout
    const nextBox = { width, height }

    if (hasSize(nextBox)) {
      setBox(nextBox)
    }
  }

  function finishLoading() {
    asked.rememberLoaded()
    onLoad?.()
  }

  function giveUp() {
    asked.rememberBroken()
    onError?.()
  }

  function pickRatio() {
    if (ratio != null) {
      return ratio
    }

    const size = readSourceSize(askedPicture?.source ?? null)

    if (size != null) {
      return size.width / size.height
    }

    return USUAL_RATIO
  }

  // A broken picture holds a button, which a picture would hide from a screen
  // reader.
  function pickRoleProps() {
    if (isBroken) {
      return null
    }

    return {
      role: 'img',
      accessible: label != '',
      'aria-busy': asked.isLoaded == false,
      'aria-hidden': label == '',
      'aria-label': label,
    } as const
  }

  const pictures = [keptPicture, askedPicture].filter(
    function isThere(picture) {
      return picture != null
    },
  )

  return (
    <Entrance
      preset={entrance}
      style={[styles.frame, { aspectRatio: pickRatio() }, style]}
    >
      <View {...pickRoleProps()} onLayout={measureBox} style={styles.whole}>
        <View
          dir="ltr"
          style={[styles.whole, Platform.OS != 'web' && LEFT_TO_RIGHT]}
        >
          {isWaiting && previewColor != null && (
            <View style={[styles.whole, { backgroundColor: previewColor }]} />
          )}

          {/* A gray plate, also before the height of the pulse is known. */}
          {showsPulse && box == null && (
            <View style={[styles.whole, styles.firstPlate]} />
          )}

          {showsPulse && box != null && (
            <Skeleton
              entrance="none"
              style={[styles.pulse, { height: box.height }]}
            />
          )}

          {isWaiting && preview != null && (
            <PreviewLayer look={look} source={preview} />
          )}

          {pictures.map(function drawPicture(picture) {
            return (
              <PictureLayer
                key={`${picture.name} ${attempt}`}
                look={look}
                onError={giveUp}
                onLanded={asked.rememberLanded}
                onLoad={finishLoading}
                renderImage={renderImage}
                source={picture.source}
              />
            )
          })}
        </View>

        {isBroken && box != null && (
          <BrokenPicture
            box={box}
            label={label}
            onTryAgain={asked.tryAgain}
            retrying={asked.isRetrying}
            words={words}
          />
        )}
      </View>
    </Entrance>
  )
}

const MIDDLE: PicturePoint = { x: 0.5, y: 0.5 }
const USUAL_RATIO = 3 / 2

// The point in focus belongs to the picture, which no language mirrors.
const LEFT_TO_RIGHT: ViewStyle = { direction: 'ltr' }

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    whole: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    firstPlate: {
      backgroundColor: design.secondary,
    },
    pulse: {
      borderRadius: 0,
    },
  })

  return styles
}

prepareStyles(createStyles)
