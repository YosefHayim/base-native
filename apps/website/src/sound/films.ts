import { findMedia } from './media-address'

export interface Film {
  address: string
  posterAddress: string
  seconds: number
}

// All made for this website, like the music in tracks.ts.
export const films = {
  marble: {
    address: findMedia('marble.mp4'),
    posterAddress: findMedia('marble.jpg'),
    seconds: 15,
  },
  sea: {
    address: findMedia('sea.mp4'),
    posterAddress: findMedia('sea.jpg'),
    seconds: 8,
  },
  train: {
    address: findMedia('train.mp4'),
    posterAddress: findMedia('train.jpg'),
    seconds: 8,
  },
  snow: {
    address: findMedia('snow.mp4'),
    posterAddress: findMedia('snow.jpg'),
    seconds: 8,
  },
} satisfies Record<string, Film>
