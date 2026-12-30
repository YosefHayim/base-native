import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { AudioPlayer } from 'touchmade/audio-player'
import { design } from 'touchmade/design'
import { Lyrics } from 'touchmade/lyrics'
import { MiniPlayer } from 'touchmade/mini-player'
import { TabBar, type TabBarTab } from 'touchmade/tab-bar'

import copy from '@/copy/mini-player.json'
import soundCopy from '@/copy/sound.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { Cover } from '@/examples/media/mini-player-covers'
import { albumSongs, useAlbum } from '@/examples/media/use-album'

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

export function MiniPlayerShowcase() {
  const [tabBarHeight, setTabBarHeight] = useState(64)
  const { song, songNumber, sound, playSong, playNext, playPrevious } =
    useAlbum(8.8)

  let secondLine = copy.showcaseBand

  if (sound.problem != null) {
    secondLine = soundCopy[sound.problem]
  }

  function measureTabBar(event: LayoutChangeEvent) {
    setTabBarHeight(event.nativeEvent.layout.height)
  }

  return (
    <ShowcaseSheet>
      <View
        accessibilityLabel={copy.sampleLabel}
        role="group"
        style={styles.screen}
      >
        <View style={styles.album}>
          <View style={styles.albumCover}>
            <Cover art="windows" />
          </View>
          <Text style={styles.heading}>{copy.showcaseHeading}</Text>
          <Text style={styles.band}>{copy.showcaseBand}</Text>
          <Text style={styles.year}>{copy.showcaseYear}</Text>
        </View>

        <View>
          {Array.from(
            albumSongs.entries(),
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
                  style={styles.song}
                >
                  <Text style={styles.songNumber}>{rowNumber + 1}</Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.songTitle, isCurrent && styles.currentSong]}
                  >
                    {listed.title}
                  </Text>
                  <Text style={styles.songLength}>{listed.length}</Text>
                </Pressable>
              )
            },
          )}
        </View>

        <View onLayout={measureTabBar} style={styles.tabs}>
          <TabBar defaultValue="albums" entrance="none" tabs={tabs} />
        </View>

        <MiniPlayer
          cover={<Cover art={song.art} />}
          description={secondLine}
          busy={sound.isLoading}
          onNext={playNext}
          onPlayingChange={sound.setIsPlaying}
          panel={
            <Lyrics
              key={song.id}
              lines={song.lines}
              onSeek={sound.setPosition}
              playing={sound.isPlaying && sound.isLoading == false}
              position={sound.position}
              style={styles.lyrics}
            />
          }
          playing={sound.isPlaying}
          position={sound.position}
          seconds={song.track.seconds}
          tabBarHeight={tabBarHeight}
          tint={song.tint}
          title={song.title}
        >
          <AudioPlayer
            levels={song.track.levels}
            busy={sound.isLoading}
            onNext={playNext}
            onPlayingChange={sound.setIsPlaying}
            onPrevious={playPrevious}
            onSeek={sound.setPosition}
            onVolumeChange={sound.setVolume}
            playing={sound.isPlaying}
            position={sound.position}
            seconds={song.track.seconds}
            skipSeconds={0}
            speeds={oneSpeed}
            volume={sound.volume}
          />
        </MiniPlayer>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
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
