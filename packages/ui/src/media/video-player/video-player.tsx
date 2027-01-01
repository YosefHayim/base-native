import { Image, StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { AspectRatio } from '../../layout/aspect-ratio'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { LoadingMark } from '../audio-player/marks'
import { PlayButton } from '../play-button'
import {
  FullscreenMark,
  readClockLabel,
  SeekTrack,
  SpeakerMark,
  useVideoPlayer,
  VideoButton,
  VideoPicture,
  type VideoPlayerProps,
  VolumeMark,
} from './parts'

export type { VideoSurfaceProps } from '../video-surface'
export { readClockLabel, readNextPlaybackRate } from './parts'

export function VideoPlayer(settings: VideoPlayerProps) {
  const {
    showThumbnailOverlay = false,
    size = 'md',
    renderVideo,
    words: passedWords,
    style,
    entrance,
  } = settings
  const player = useVideoPlayer(settings)
  const design = useDesign()
  const styles = useStyles(createStyles)

  // The scrim and destructiveForeground stay dark and white in both themes,
  // which is what controls over a video need.
  const markColor = design.destructiveForeground

  // The poster already has the large one.
  const playButton = player.showsPoster == false && (
    <PlayButton
      mark={player.playMark}
      size="sm"
      words={{ play: passedWords?.play }}
      onPress={player.handlePlayPress}
    />
  )

  const seekLine = (
    <>
      {player.showsTime && (
        <Text style={styles.time}>{readClockLabel(player.currentSeconds)}</Text>
      )}

      {player.showsTime && (
        <SeekTrack
          label={player.words.seek}
          durationSeconds={player.durationSeconds}
          trackWidth={player.trackWidth}
          style={styles.trackHit}
          onSeek={player.handleSeek}
          onTrackWidth={player.setTrackWidth}
        >
          <View pointerEvents="none" style={styles.track}>
            <View style={[styles.fill, { width: player.fillSide }]} />
          </View>
        </SeekTrack>
      )}

      {player.showsLength && (
        <Text style={styles.time}>
          {readClockLabel(player.durationSeconds)}
        </Text>
      )}
    </>
  )

  const endButtons = (
    <>
      <VideoButton
        label={player.muteLabel}
        style={styles.barButton}
        onPress={player.handleMutePress}
      >
        <SpeakerMark
          color={markColor}
          side={BAR_ICON_SIDE}
          isMuted={player.isMuted}
        />
      </VideoButton>

      {player.showsVolume && (
        <VideoButton
          label={player.words.volume}
          style={styles.barButton}
          onPress={player.handleVolumePress}
        >
          <VolumeMark
            color={markColor}
            side={BAR_ICON_SIDE}
            volume={player.volume}
          />
        </VideoButton>
      )}

      {player.showsVolume && (
        <VideoButton style={styles.barButton} onPress={player.handleSpeedPress}>
          <Text style={styles.speed}>{player.speedLabel}</Text>
        </VideoButton>
      )}

      <VideoButton
        label={player.words.fullScreen}
        style={styles.barButton}
        onPress={player.handleFullscreenPress}
      >
        <FullscreenMark color={markColor} side={BAR_ICON_SIDE} />
      </VideoButton>
    </>
  )

  let controlBar = (
    <View style={styles.bar}>
      <View pointerEvents="none" style={styles.barVeil} />
      {playButton}
      {seekLine}
      {endButtons}
    </View>
  )

  // The large player has too many buttons to share a row with the seek line.
  if (size == 'lg') {
    controlBar = (
      <View style={[styles.bar, styles.tallBar]}>
        <View pointerEvents="none" style={styles.barVeil} />
        <View style={styles.barRow}>{seekLine}</View>
        <View style={styles.barRow}>
          {playButton}
          <View style={styles.barSpace} />
          {endButtons}
        </View>
      </View>
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <AspectRatio ratio={16 / 9}>
        <View style={styles.stage}>
          <VideoPicture surface={player.surface} renderVideo={renderVideo} />

          {player.isPlaying && player.isLoading && (
            <View aria-hidden pointerEvents="none" style={styles.loading}>
              <LoadingMark color={markColor} side={LOADING_SIDE} />
            </View>
          )}

          {player.showsPoster && (
            <VideoButton
              label={player.words.play}
              style={[styles.poster, size == 'lg' && styles.posterAboveTallBar]}
              onPress={player.handlePlayPress}
            >
              {player.posterUrl != null && (
                <Image
                  resizeMode="cover"
                  source={{ uri: player.posterUrl }}
                  style={styles.posterImage}
                />
              )}
              {showThumbnailOverlay && <View style={styles.veil} />}
              <PlayButton mark="play" size="lg" />
            </VideoButton>
          )}

          {controlBar}
        </View>
      </AspectRatio>
    </Entrance>
  )
}

const BAR_ICON_SIDE = 16
const LOADING_SIDE = 44
const POSTER_VEIL_OPACITY = 0.7

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    stage: {
      flex: 1,
      backgroundColor: design.scrim,
    },
    poster: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: 'center',
      justifyContent: 'center',
      // What stands outside of it is cut off, so the ring of the keys stays inside.
      outlineOffset: -4,
      outlineColor: design.viewerInk,
    },
    loading: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    posterImage: {
      // Under the ring of the part, which would be hidden otherwise.
      zIndex: -1,
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
    veil: {
      zIndex: -1,
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: design.scrim,
      opacity: POSTER_VEIL_OPACITY,
    },
    bar: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      left: 0,
      flexDirection: 'row',
      alignItems: 'center',
      // Small gaps give the seek line more of a narrow player.
      gap: design.switchInset,
      padding: design.actionGap,
    },
    tallBar: {
      flexDirection: 'column',
      alignItems: 'stretch',
    },
    barRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.switchInset,
    },
    barSpace: {
      flex: 1,
    },
    // Keeps the middle play button clear of the two-row bar.
    posterAboveTallBar: {
      paddingBottom:
        design.controlHeightSmall * 2 +
        design.actionGap * 2 +
        design.switchInset,
    },
    barVeil: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: design.scrim,
    },
    barButton: {
      outlineColor: design.viewerInk,
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
    },
    // The hit area is as tall as the buttons, so the thin line is easy to press.
    trackHit: {
      outlineColor: design.viewerInk,
      flex: 1,
      height: design.controlHeightSmall,
      justifyContent: 'center',
    },
    track: {
      height: 4,
      borderRadius: 2,
      backgroundColor: design.mutedForeground,
    },
    fill: {
      height: 4,
      borderRadius: 2,
      backgroundColor: design.destructiveForeground,
    },
    time: {
      marginHorizontal: design.switchInset,
      color: design.destructiveForeground,
      fontSize: design.labelSize,
    },
    speed: {
      color: design.destructiveForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
