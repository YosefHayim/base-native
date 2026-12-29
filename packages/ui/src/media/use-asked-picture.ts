import { useState } from 'react'
import { type ImageSourcePropType, PixelRatio } from 'react-native'

import {
  keepLargerSize,
  type PictureSize,
  pickPixelSize,
} from './picture-rules'

// An address, or a function that writes one for the pixels that are needed.
export type PictureSource =
  ImageSourcePropType | ((pixels: PictureSize) => ImageSourcePropType)

interface AskedPicture {
  name: string
  source: ImageSourcePropType
  pixels: PictureSize | null
}

interface PictureNeed {
  source: PictureSource
  box: PictureSize | null
  zoom: number
}

export function useAskedPicture({ source, box, zoom }: PictureNeed) {
  const pixels = usePixels(box, zoom)
  const [landedPicture, setLandedPicture] = useState<AskedPicture | null>(null)
  const [brokenName, setBrokenName] = useState<string | null>(null)
  const [loadedName, setLoadedName] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [isRetrying, setIsRetrying] = useState(false)

  const askedPicture = askForPicture(source, pixels)
  const askedName = askedPicture?.name ?? null
  const isLanded = askedName != null && landedPicture?.name == askedName
  const keptPicture = pickKeptPicture()
  const isBroken = askedName != null && brokenName == askedName

  // While a larger file of the same picture loads, the smaller one stays.
  function pickKeptPicture() {
    if (landedPicture == null || isLanded) {
      return null
    }

    const samePicture = askForPicture(source, landedPicture.pixels)

    if (samePicture?.name == landedPicture.name) {
      return landedPicture
    }

    return null
  }

  function rememberLoaded() {
    setBrokenName(null)
    setIsRetrying(false)
    setLoadedName(askedName)
  }

  function rememberBroken() {
    setBrokenName(askedName)
    setIsRetrying(false)
  }

  function rememberLanded() {
    setLandedPicture(askedPicture)
  }

  function tryAgain() {
    setAttempt(attempt + 1)
    setIsRetrying(true)
  }

  return {
    askedPicture,
    keptPicture,
    attempt,
    isBroken: isBroken && keptPicture == null,
    isLoaded: askedName != null && loadedName == askedName,
    isLanded,
    isRetrying,
    rememberLoaded,
    rememberBroken,
    rememberLanded,
    tryAgain,
  }
}

function usePixels(box: PictureSize | null, zoom: number) {
  const [askedPixels, setAskedPixels] = useState<PictureSize | null>(null)

  if (box == null) {
    return null
  }

  const nextPixels = pickPixelSize({
    box,
    pixelDensity: PixelRatio.get(),
    zoom,
  })

  const pixels = keepLargerSize(askedPixels, nextPixels)

  if (pixels != askedPixels) {
    setAskedPixels(pixels)
  }

  return pixels
}

function askForPicture(
  source: PictureSource,
  pixels: PictureSize | null,
): AskedPicture | null {
  if (typeof source != 'function') {
    return { name: JSON.stringify(source), source, pixels: null }
  }

  if (pixels == null) {
    return null
  }

  const pickedSource = source(pixels)

  return { name: JSON.stringify(pickedSource), source: pickedSource, pixels }
}
