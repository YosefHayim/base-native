import type { SortableGridItem } from 'touchmade/sortable-grid'
import {
  type PhotoLight,
  type PhotoScene,
  ScenePicture,
} from '@/components/media/photo-grid/scenes'
import copy from '@/components/media/photo-grid/words.json'

export interface CabinPhoto extends SortableGridItem {
  scene: PhotoScene
  light: PhotoLight
}

function createPhoto(scene: PhotoScene, light: PhotoLight): CabinPhoto {
  return { id: scene, label: copy.sceneNames[scene], scene, light }
}

export const CABIN_PHOTOS: readonly CabinPhoto[] = [
  createPhoto('lake', 'morning'),
  createPhoto('hut', 'dusk'),
  createPhoto('coffee', 'golden'),
  createPhoto('meadow', 'noon'),
  createPhoto('peaks', 'golden'),
  createPhoto('stars', 'night'),
  createPhoto('road', 'noon'),
  createPhoto('boat', 'noon'),
  createPhoto('pines', 'mist'),
  createPhoto('valley', 'dusk'),
]

export function drawCabinPhoto({ scene, light }: CabinPhoto) {
  return <ScenePicture light={light} mirrored={false} scene={scene} />
}
