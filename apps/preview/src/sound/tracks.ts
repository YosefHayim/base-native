import { findMedia } from './media-address'
import trackLevels from './track-levels.json'

export interface Track {
  address: string
  seconds: number
  // How loud each eighth of a second is, measured in the finished file.
  levels: number[]
}

// All made for this website. How, is written in media-workshop/SOURCES.txt.
export const tracks = {
  // Warm and slow, soft keys and brushed drums.
  windows: {
    address: findMedia('eleven-small-windows.m4a'),
    ...trackLevels['eleven-small-windows'],
  },
  // Bright and quick, with a tune to whistle.
  umbrella: {
    address: findMedia('borrowed-umbrella.m4a'),
    ...trackLevels['borrowed-umbrella'],
  },
  // Calm, with plucked strings.
  ferry: {
    address: findMedia('ferry-without-a-name.m4a'),
    ...trackLevels['ferry-without-a-name'],
  },
  whistledNote: {
    address: findMedia('whistled-note.m4a'),
    ...trackLevels['whistled-note'],
  },
} satisfies Record<string, Track>
