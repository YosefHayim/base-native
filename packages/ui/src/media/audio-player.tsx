import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { ListIcon } from '../icons/single/list-glyph'
import { Text } from '../words-and-labels/text'
import { AudioPlayerChapters } from './audio-player-chapters'
import { PlayPauseMark, SkipMark, TrackMark } from './audio-player-marks'
import {
  AudioButton,
  type AudioPlayerProps,
  TurningButton,
  useAudioPlayer,
} from './audio-player-parts'
import {
  BUTTON_GAP,
  BUTTON_SIDE,
  formatPlayTime,
  PLAY_SIDE,
  SIDE_REACH,
} from './audio-player-rules'
import { AudioPlayerVolume } from './audio-player-volume'
import { AudioPlayerWave, PlayingDirection } from './audio-player-wave'

export type { AudioChapter } from './audio-player-rules'

export function AudioPlayer(settings: AudioPlayerProps) {
  const {
    levels,
    seconds,
    busy = false,
    volume = 1,
    onVolumeChange,
    onPrevious,
    onNext,
    disabled = false,
    style,
  } = settings
  const player = useAudioPlayer(settings)
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { words, chapter } = player

  const speedSide = (
    <View style={[styles.side, { minWidth: player.sideWidth }]}>
      {player.canChangeSpeed && (
        <AudioButton
          disabled={disabled}
          label={words.speedNow(player.currentSpeed)}
          onPress={player.changeSpeed}
          style={styles.sideButton}
          pressedStyle={styles.pressed}
        >
          <Text style={styles.speed}>{player.currentSpeed}×</Text>
        </AudioButton>
      )}
    </View>
  )

  const chaptersSide = (
    <View
      style={[styles.side, styles.lastSide, { minWidth: player.sideWidth }]}
    >
      {player.hasChapters && (
        <AudioButton
          disabled={disabled}
          expanded={player.showsChapters}
          label={words.chapters}
          onPress={player.toggleChapters}
          style={[
            styles.sideButton,
            player.showsChapters && styles.openSideButton,
          ]}
          pressedStyle={styles.pressed}
        >
          <ListIcon color={design.foreground} width={20} />
        </AudioButton>
      )}
    </View>
  )

  const previousButton = onPrevious != null && (
    <AudioButton
      disabled={disabled}
      label={words.previous}
      onPress={onPrevious}
      style={styles.moveButton}
      pressedStyle={styles.pressed}
    >
      <TrackMark color={design.foreground} direction="back" side={TRACK_SIDE} />
    </AudioButton>
  )

  const nextButton = onNext != null && (
    <AudioButton
      disabled={disabled}
      label={words.next}
      onPress={onNext}
      style={styles.moveButton}
      pressedStyle={styles.pressed}
    >
      <TrackMark
        color={design.foreground}
        direction="forward"
        side={TRACK_SIDE}
      />
    </AudioButton>
  )

  // Part of the drawing, so it keeps the size of the ring around it.
  const secondsInRing = (
    <Text allowFontScaling={false} style={styles.skipSeconds}>
      {player.skipSeconds}
    </Text>
  )

  return (
    <View
      onLayout={player.rememberWidth}
      style={[styles.frame, disabled && styles.disabled, style]}
    >
      {chapter != null && (
        <Text numberOfLines={1} style={styles.chapter}>
          {chapter.title}
        </Text>
      )}

      <PlayingDirection>
        <AudioPlayerWave
          chapters={player.chapters}
          disabled={disabled}
          label={words.positionInRecording}
          levels={levels}
          onScrub={player.setScrub}
          onSeek={player.seek}
          playing={player.isHeard}
          position={player.shownPosition}
          scrub={player.scrub}
          seconds={seconds}
          valueText={player.valueText}
        />

        <View aria-hidden={true} style={styles.times}>
          <Text
            maxFontSizeMultiplier={MOST_TIME_GROWTH}
            style={[styles.time, player.scrub != null && styles.heldTime]}
          >
            {formatPlayTime(player.shownPosition)}
          </Text>
          <Text
            maxFontSizeMultiplier={MOST_TIME_GROWTH}
            numberOfLines={1}
            style={[styles.time, styles.scrubWords]}
          >
            {player.scrubWords}
          </Text>
          <Text maxFontSizeMultiplier={MOST_TIME_GROWTH} style={styles.time}>
            -{formatPlayTime(player.timeLeft)}
          </Text>
        </View>
      </PlayingDirection>

      <PlayingDirection style={styles.controls}>
        {player.hasSides && player.hasLowerRow == false && speedSide}

        <View style={styles.middle}>
          {player.hasLowerTracks == false && previousButton}

          {player.canSkip && (
            <TurningButton
              direction="back"
              disabled={disabled}
              label={words.skipBackBy(player.skipSeconds)}
              onPress={player.skipBack}
              style={styles.moveButton}
              pressedStyle={styles.pressed}
              ring={
                <SkipMark
                  color={design.foreground}
                  direction="back"
                  side={SKIP_SIDE}
                />
              }
            >
              {secondsInRing}
            </TurningButton>
          )}

          <AudioButton
            label={player.playWords}
            busy={player.isPlaying && busy}
            disabled={disabled}
            onPress={player.togglePlaying}
            style={styles.play}
            pressedStyle={styles.pressedPlay}
          >
            <PlayPauseMark
              color={design.primaryForeground}
              busy={busy}
              playing={player.isPlaying}
              side={PLAY_MARK_SIDE}
            />
          </AudioButton>

          {player.canSkip && (
            <TurningButton
              direction="forward"
              disabled={disabled}
              label={words.skipForwardBy(player.skipSeconds)}
              onPress={player.skipForward}
              style={styles.moveButton}
              pressedStyle={styles.pressed}
              ring={
                <SkipMark
                  color={design.foreground}
                  direction="forward"
                  side={SKIP_SIDE}
                />
              }
            >
              {secondsInRing}
            </TurningButton>
          )}

          {player.hasLowerTracks == false && nextButton}
        </View>

        {player.hasSides && player.hasLowerRow == false && chaptersSide}
      </PlayingDirection>

      {player.hasLowerRow && (
        <PlayingDirection style={styles.lowerRow}>
          {speedSide}
          {player.hasLowerTracks && previousButton}
          {player.hasLowerTracks && nextButton}
          {chaptersSide}
        </PlayingDirection>
      )}

      {onVolumeChange != null && (
        <AudioPlayerVolume
          disabled={disabled}
          label={words.volume}
          muteLabel={words.mute}
          onVolumeChange={onVolumeChange}
          unmuteLabel={words.unmute}
          volume={volume}
        />
      )}

      {player.showsChapters && (
        <AudioPlayerChapters
          chapters={player.chapters}
          currentId={chapter?.id}
          disabled={disabled}
          onSeek={player.seek}
        />
      )}
    </View>
  )
}

const PLAY_MARK_SIDE = 30
const SKIP_SIDE = 32
const TRACK_SIDE = 26
// Both times and the words between them share one line.
const MOST_TIME_GROWTH = 1.4

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    chapter: {
      marginBottom: 8,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    times: {
      minHeight: 20,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 4,
    },
    scrubWords: {
      flex: 1,
      textAlign: 'center',
    },
    time: {
      color: design.mutedForeground,
      fontSize: 12.5,
      fontVariant: ['tabular-nums'],
    },
    heldTime: {
      color: design.foreground,
      fontWeight: '600',
    },
    controls: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 12,
      marginBottom: 4,
    },
    lowerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 4,
    },
    // The buttons reach past the edge, so their drawings line up with the wave.
    side: {
      alignItems: 'flex-start',
      marginHorizontal: -SIDE_REACH,
    },
    lastSide: {
      alignItems: 'flex-end',
    },
    sideButton: {
      minWidth: BUTTON_SIDE,
      minHeight: BUTTON_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      userSelect: 'none',
    },
    openSideButton: {
      backgroundColor: design.secondary,
    },
    speed: {
      color: design.foreground,
      fontSize: design.labelSize - 1,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    middle: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: BUTTON_GAP,
    },
    play: {
      width: PLAY_SIDE,
      height: PLAY_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: PLAY_SIDE / 2,
      backgroundColor: design.primary,
    },
    pressedPlay: {
      transform: [{ scale: 0.94 }],
    },
    moveButton: {
      width: BUTTON_SIDE,
      height: BUTTON_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BUTTON_SIDE / 2,
    },
    pressed: {
      opacity: 0.55,
    },
    skipSeconds: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      color: design.foreground,
      fontSize: 10.5,
      fontWeight: '700',
      lineHeight: 45,
      userSelect: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
