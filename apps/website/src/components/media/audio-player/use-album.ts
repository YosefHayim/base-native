import { useState } from 'react'
import type { LyricsLine } from 'touchmade/lyrics'

import lyricsCopy from '@/components/media/lyrics/words.json'
import type { CoverArt } from '@/components/media/mini-player/covers'
import copy from '@/components/media/mini-player/words.json'
import { type Track, tracks } from '@/sound/tracks'
import { useSound } from '@/sound/use-sound'

interface Song {
  id: string
  title: string
  length: string
  art: CoverArt
  tint: string
  track: Track
  lines: readonly LyricsLine[]
}

const firstSong: Song = {
  ...copy.showcaseSongs.windows,
  id: 'windows',
  art: 'windows',
  tint: '#8a63c9',
  track: tracks.windows,
  lines: lyricsCopy.showcaseLines,
}

export const albumSongs: readonly Song[] = [
  firstSong,
  {
    ...copy.showcaseSongs.ferry,
    id: 'ferry',
    art: 'ferry',
    tint: '#2f9a94',
    track: tracks.ferry,
    lines: copy.ferryLines,
  },
  {
    ...copy.showcaseSongs.umbrella,
    id: 'umbrella',
    art: 'umbrella',
    tint: '#ea6a48',
    track: tracks.umbrella,
    lines: lyricsCopy.exampleLines,
  },
]

// Three songs that really play, one after the other.
export function useAlbum(startPosition: number) {
  const [songNumber, setSongNumber] = useState(0)
  const song = albumSongs[songNumber] ?? firstSong
  const sound = useSound({
    track: firstSong.track,
    startPosition,
    onEnded: playNext,
  })

  function playSong(nextNumber: number) {
    const nextSong = albumSongs[nextNumber] ?? firstSong

    setSongNumber(nextNumber)
    sound.playTrack(nextSong.track)
  }

  function playNext() {
    playSong((songNumber + 1) % albumSongs.length)
  }

  function playPrevious() {
    const last = albumSongs.length - 1

    playSong((songNumber + last) % albumSongs.length)
  }

  return { song, songNumber, sound, playSong, playNext, playPrevious }
}
