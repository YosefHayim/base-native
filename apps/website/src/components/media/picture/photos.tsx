import { type ReactNode, useEffect, useEffectEvent } from 'react'
import { View } from 'react-native'
import type { PictureImage } from 'touchmade/picture'

import { RidgePhoto } from '@/components/media/image-cropper/photo'
import {
  type PhotoLight,
  type PhotoScene,
  ScenePicture,
} from '@/components/media/photo-grid/scenes'

interface DrawnPhotoProps {
  image: PictureImage
  // How long the stand-in for a server takes. Without it, it never answers.
  milliseconds: number | null
  isMissing?: boolean
}

interface DrawnScene {
  scene: PhotoScene
  light: PhotoLight
}

export const WALK_PHOTO = createAddress('walk')
export const LAKE_PHOTO = createAddress('lake')
export const HUT_PHOTO = createAddress('hut')
export const STARS_PHOTO = createAddress('stars')

const SCENES: Record<string, DrawnScene> = {
  lake: { scene: 'lake', light: 'morning' },
  hut: { scene: 'hut', light: 'dusk' },
  stars: { scene: 'stars', light: 'night' },
}

const WIDE_SIZE = { width: 1200, height: 800 }
const SQUARE_SIZE = { width: 800, height: 800 }

function createAddress(name: string) {
  return { uri: `https://photos.example/${name}.jpg` }
}

export function drawQuickPhoto(image: PictureImage) {
  return <DrawnPhoto image={image} milliseconds={700} />
}

export function drawSlowPhoto(image: PictureImage) {
  return <DrawnPhoto image={image} milliseconds={1600} />
}

export function drawStillPhoto(image: PictureImage) {
  return <DrawnPhoto image={image} milliseconds={0} />
}

export function drawWaitingPhoto(image: PictureImage) {
  return <DrawnPhoto image={image} milliseconds={null} />
}

export function drawMissingPhoto(image: PictureImage) {
  return <DrawnPhoto image={image} isMissing milliseconds={700} />
}

// Stands in for a photo on the web: drawn here, but it takes its time to come,
// tells its size, and can fail.
export function DrawnPhoto({
  image,
  milliseconds,
  isMissing = false,
}: DrawnPhotoProps) {
  const name = readName(image)

  const answer = useEffectEvent(function answer() {
    if (isMissing) {
      image.onError()
      return
    }

    image.onLoad(pickSize(name))
  })

  useEffect(
    function answerLikeServer() {
      if (milliseconds == null) {
        return
      }

      const arrival = setTimeout(function arrive() {
        answer()
      }, milliseconds)

      return function forget() {
        clearTimeout(arrival)
      }
    },
    [milliseconds],
  )

  return <View style={image.style}>{drawPhoto(name)}</View>
}

function drawPhoto(name: string): ReactNode {
  const drawnScene = SCENES[name]

  if (drawnScene == null) {
    return <RidgePhoto />
  }

  return <ScenePicture {...drawnScene} mirrored={false} />
}

function pickSize(name: string) {
  if (name in SCENES) {
    return SQUARE_SIZE
  }

  return WIDE_SIZE
}

// "lake" of https://photos.example/lake.jpg
function readName({ source }: PictureImage): string {
  const hasAddress = typeof source == 'object' && Array.isArray(source) == false

  if (hasAddress && 'uri' in source) {
    const fileName = source.uri?.split('/').at(-1) ?? ''

    return fileName.split('.')[0] ?? ''
  }

  return ''
}
