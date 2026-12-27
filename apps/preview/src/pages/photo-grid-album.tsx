import type { PhotoGridPhoto } from 'base-native/photo-grid'

import copy from '@/copy/photo-grid.json'

import {
  PHOTO_LIGHTS,
  PHOTO_SCENES,
  type PhotoLight,
  type PhotoScene,
  ScenePicture,
} from './photo-grid-scenes'

interface AlbumPhoto extends PhotoGridPhoto {
  scene: PhotoScene
  light: PhotoLight
  mirrored: boolean
}

interface AlbumPlan {
  firstDay: number
  photosEachDay: readonly number[]
}

const DAY_MILLISECONDS = 24 * 60 * 60 * 1000

// Always the same album: the order is mixed by counting, not by chance.
export function createAlbum({ firstDay, photosEachDay }: AlbumPlan) {
  const photos: AlbumPhoto[] = []

  for (const [dayIndex, photoCount] of photosEachDay.entries()) {
    const day = writeDay(firstDay + dayIndex * DAY_MILLISECONDS)
    const places = Array.from({ length: photoCount }).keys()

    for (const place of places) {
      const mix = place * 5 + dayIndex * 7 + Math.floor(place / 12)
      const scene = PHOTO_SCENES[mix % PHOTO_SCENES.length] ?? 'peaks'
      const minute = String((place * 7) % 60).padStart(2, '0')
      const hour = 7 + Math.floor((place * 13) / photoCount)

      photos.push({
        id: `${dayIndex}-${place}`,
        label: `${copy.sceneNames[scene]}, ${hour}:${minute}`,
        day,
        scene,
        light: pickLight(hour),
        mirrored: mix % 2 == 1,
      })
    }
  }

  return photos
}

export function drawAlbumPhoto({ scene, light, mirrored }: AlbumPhoto) {
  return <ScenePicture light={light} mirrored={mirrored} scene={scene} />
}

function pickLight(hour: number): PhotoLight {
  const place = Math.floor(((hour - 7) * PHOTO_LIGHTS.length) / 13)

  return LIGHTS_OF_A_DAY[place] ?? 'noon'
}

const LIGHTS_OF_A_DAY: readonly PhotoLight[] = [
  'morning',
  'mist',
  'noon',
  'golden',
  'dusk',
  'night',
]

function writeDay(time: number) {
  const date = new Date(time)
  const weekday = copy.weekdays[date.getUTCDay()] ?? ''
  const month = copy.months[date.getUTCMonth()] ?? ''

  return `${weekday}, ${date.getUTCDate()} ${month}`
}

export const HOLIDAY_ALBUM = createAlbum({
  firstDay: Date.UTC(2027, 5, 12),
  photosEachDay: [14, 23, 9, 31, 17, 26, 12],
})
