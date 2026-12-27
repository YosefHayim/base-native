import { AudioPlayer } from 'base-native/audio-player'
import { design } from 'base-native/design'
import { Lyrics } from 'base-native/lyrics'
import { MiniPlayer } from 'base-native/mini-player'
import { TabBar, type TabBarTab } from 'base-native/tab-bar'
import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import lyricsCopy from '@/copy/lyrics.json'
import copy from '@/copy/mini-player.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'
import { drawSongLevels } from '@/pages/audio-player-levels'
import { Cover, type CoverArt } from '@/pages/mini-player-covers'
import { usePretendSound } from '@/pages/mini-player-sound'

interface SongDetails {
  art: CoverArt
  tint: string
  levels: number[]
  lines: typeof lyricsCopy.showcaseLines
}

const songDetails: SongDetails[] = [
  {
    art: 'windows',
    tint: '#8a63c9',
    levels: drawSongLevels(420),
    lines: lyricsCopy.showcaseLines,
  },
  {
    art: 'ferry',
    tint: '#2f9a94',
    levels: drawSongLevels(360),
    lines: copy.ferryLines,
  },
  {
    art: 'umbrella',
    tint: '#ea6a48',
    levels: drawSongLevels(480),
    lines: copy.umbrellaLines,
  },
]

const tabs: readonly TabBarTab[] = [
  {
    name: 'home',
    label: copy.showcaseHomeTab,
    icon: 'home',
    count: null,
    hasDot: false,
  },
  {
    name: 'search',
    label: copy.showcaseSearchTab,
    icon: 'search',
    count: null,
    hasDot: false,
  },
  {
    name: 'albums',
    label: copy.showcaseAlbumTab,
    icon: 'music',
    count: null,
    hasDot: false,
  },
]

const oneSpeed = [1]
const FIRST_POSITION = 45.6

export function MiniPlayerShowcase() {
  const [songNumber, setSongNumber] = useState(0)
  const [tabBarHeight, setTabBarHeight] = useState(64)
  const song = copy.showcaseSongs[songNumber]
  const details = songDetails[songNumber]
  const sound = usePretendSound({
    seconds: song?.seconds ?? 0,
    startPosition: FIRST_POSITION,
  })

  if (song == null || details == null) {
    return null
  }

  function playSong(nextNumber: number) {
    setSongNumber(nextNumber)
    sound.setPosition(0)
    sound.setIsPlaying(true)
  }

  function playNext() {
    playSong((songNumber + 1) % copy.showcaseSongs.length)
  }

  function playPrevious() {
    const last = copy.showcaseSongs.length - 1

    playSong((songNumber + last) % copy.showcaseSongs.length)
  }

  function measureTabBar(event: LayoutChangeEvent) {
    setTabBarHeight(event.nativeEvent.layout.height)
  }

  return (
    <ShowcaseSheet>
      <View
        accessibilityLabel={copy.sampleLabel}
        role="group"
        style={looks.screen}
      >
        <View style={looks.album}>
          <View style={looks.albumCover}>
            <Cover art="windows" />
          </View>
          <Text style={looks.heading}>{copy.showcaseHeading}</Text>
          <Text style={looks.band}>{copy.showcaseBand}</Text>
          <Text style={looks.year}>{copy.showcaseYear}</Text>
        </View>

        <View>
          {Array.from(
            copy.showcaseSongs.entries(),
            function showSong([rowNumber, listed]) {
              const isCurrent = rowNumber == songNumber

              function playThisSong() {
                playSong(rowNumber)
              }

              return (
                <Pressable
                  accessibilityRole="button"
                  aria-current={isCurrent}
                  key={listed.id}
                  onPress={playThisSong}
                  style={looks.song}
                >
                  <Text style={looks.songNumber}>{rowNumber + 1}</Text>
                  <Text
                    numberOfLines={1}
                    style={[looks.songTitle, isCurrent && looks.currentSong]}
                  >
                    {listed.title}
                  </Text>
                  <Text style={looks.songLength}>{listed.length}</Text>
                </Pressable>
              )
            },
          )}
        </View>

        <View onLayout={measureTabBar} style={looks.tabs}>
          <TabBar defaultValue="albums" entrance="none" tabs={tabs} />
        </View>

        <MiniPlayer
          cover={<Cover art={details.art} />}
          description={copy.showcaseBand}
          onNext={playNext}
          onPlayingChange={sound.setIsPlaying}
          panel={
            <Lyrics
              key={song.id}
              lines={details.lines}
              onSeek={sound.setPosition}
              playing={sound.isPlaying}
              position={sound.position}
              style={looks.lyrics}
            />
          }
          playing={sound.isPlaying}
          position={sound.position}
          seconds={song.seconds}
          tabBarHeight={tabBarHeight}
          tint={details.tint}
          title={song.title}
        >
          <AudioPlayer
            levels={details.levels}
            onNext={playNext}
            onPlayingChange={sound.setIsPlaying}
            onPrevious={playPrevious}
            onSeek={sound.setPosition}
            playing={sound.isPlaying}
            position={sound.position}
            seconds={song.seconds}
            skipSeconds={0}
            speeds={oneSpeed}
          />
        </MiniPlayer>
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  // The app fills the sheet from edge to edge, like a phone's screen.
  screen: {
    height: 640,
    overflow: 'hidden',
    margin: -24,
    borderRadius: 23,
    borderCurve: 'continuous',
    backgroundColor: design.background,
  },
  album: {
    alignItems: 'center',
    gap: 2,
    paddingTop: 32,
    paddingBottom: 20,
  },
  albumCover: {
    width: 168,
    height: 168,
    overflow: 'hidden',
    marginBottom: 14,
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  heading: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  band: {
    color: design.foreground,
    fontSize: 14,
  },
  year: {
    color: design.mutedForeground,
    fontSize: 12.5,
  },
  song: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginHorizontal: 20,
    borderTopWidth: 1,
    borderColor: design.border,
  },
  songNumber: {
    width: 14,
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  songTitle: {
    flex: 1,
    color: design.foreground,
    fontSize: 15,
  },
  currentSong: {
    fontWeight: '700',
  },
  songLength: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  tabs: {
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: 0,
  },
  lyrics: {
    flex: 1,
  },
})
