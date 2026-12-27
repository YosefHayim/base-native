import { CameraCapture } from 'base-native/camera-capture'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/camera-capture.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'
import { CameraCaptureScene } from '@/pages/camera-capture-scene'
import { readCloseness } from '@/pages/camera-capture-zoom'

export function CameraCaptureShowcase() {
  const [zoom, setZoom] = useState(0)
  const [isTurned, setIsTurned] = useState(false)
  const [isFilming, setIsFilming] = useState(false)
  const [pictureCount, setPictureCount] = useState(0)
  const [filmCount, setFilmCount] = useState(0)
  const [taken, setTaken] = useState({ zoom: 0, isTurned: false })

  function keepPicture() {
    setTaken({ zoom, isTurned })
    setPictureCount(pictureCount + 1)
  }

  function changeFilming(nextFilming: boolean) {
    setIsFilming(nextFilming)

    if (nextFilming == false) {
      setTaken({ zoom, isTurned })
      setFilmCount(filmCount + 1)
    }
  }

  function turnAround() {
    setIsTurned(isTurned == false)
  }

  const hasTaken = pictureCount + filmCount > 0

  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text accessibilityLiveRegion="polite" style={looks.line}>
          {describeMoment({ isFilming, pictureCount, filmCount })}
        </Text>
      </View>

      <CameraCapture
        entrance="none"
        lastPicture={
          hasTaken && (
            <CameraCaptureScene
              side={pickSide(taken.isTurned)}
              zoom={readCloseness(taken.zoom)}
            />
          )
        }
        maxSeconds={30}
        onCapture={keepPicture}
        onFlip={turnAround}
        onRecordingChange={changeFilming}
        onZoomChange={setZoom}
        style={looks.camera}
        zoom={zoom}
        zoomSteps={copy.zoomSteps}
      >
        <CameraCaptureScene
          side={pickSide(isTurned)}
          zoom={readCloseness(zoom)}
        />
      </CameraCapture>
    </ShowcaseSheet>
  )
}

interface Moment {
  isFilming: boolean
  pictureCount: number
  filmCount: number
}

function describeMoment({ isFilming, pictureCount, filmCount }: Moment) {
  if (isFilming) {
    return copy.showcaseFilming
  }

  const parts: string[] = []

  if (pictureCount == 1) {
    parts.push(copy.showcaseOnePicture)
  }

  if (pictureCount > 1) {
    parts.push(`${pictureCount} ${copy.showcasePictures}`)
  }

  if (filmCount == 1) {
    parts.push(copy.showcaseOneFilm)
  }

  if (filmCount > 1) {
    parts.push(`${filmCount} ${copy.showcaseFilms}`)
  }

  if (parts.length == 0) {
    return copy.showcaseHint
  }

  return parts.join(', ')
}

function pickSide(isTurned: boolean) {
  if (isTurned) {
    return 'land'
  }

  return 'sea'
}

const looks = StyleSheet.create({
  words: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  // Closer to the edge than the words, so its three buttons fit a phone.
  camera: {
    width: 'auto',
    marginHorizontal: -14,
    marginBottom: -14,
  },
})
