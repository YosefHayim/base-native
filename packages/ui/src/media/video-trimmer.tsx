import { useState } from 'react'
import {
  type ImageSourcePropType,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { BackSwipeHold } from '../device/back-swipe-hold'
import { scrollsUpAndDown } from '../device/web-touches'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { PlayingDirection } from './audio-player-wave'
import { PlayButton } from './play-button'
import { FILM_HEIGHT, Film } from './video-trimmer-film'
import { FilmHandle, HANDLE_WIDTH, Playhead } from './video-trimmer-handle'
import { useVideoTrimmer, type VideoTrimmerProps } from './video-trimmer-parts'
import { readShare, writeTime } from './video-trimmer-rules'
import { FrameSteps } from './video-trimmer-steps'

export type { TrimRange } from './video-trimmer-rules'
export type { VideoTrimmerWords } from './video-trimmer-words'

export function VideoTrimmer(settings: VideoTrimmerProps) {
  const {
    label,
    duration,
    frames = NO_FRAMES,
    renderFrame,
    disabled = false,
    style,
    entrance,
  } = settings
  const trimmer = useVideoTrimmer(settings)
  const styles = useStyles(createStyles)
  const { words, range, heldPart, movable, isLocked, filmWidth } = trimmer

  const isHandleHeld = heldPart != null && heldPart.part != 'playhead'

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <PlayingDirection style={[styles.column, disabled && styles.disabled]}>
        <View aria-label={label} role="group" style={styles.column}>
          <View style={styles.heading}>
            <Text style={[styles.time, isHandleHeld && styles.unseen]}>
              {writeTime(trimmer.shownPosition)}
            </Text>
            <Text style={[styles.length, isHandleHeld && styles.unseen]}>
              {trimmer.lengthWords}
            </Text>

            {heldPart != null && heldPart.part != 'playhead' && (
              <HeldTime
                filmWidth={filmWidth}
                share={readShare(range[heldPart.part], duration)}
                time={writeTime(range[heldPart.part])}
                why={trimmer.why}
              />
            )}
          </View>

          <BackSwipeHold disabled={isLocked}>
            <View {...trimmer.frameTouches}>
              <View
                {...trimmer.pictureTouches}
                onLayout={trimmer.measureFilm}
                style={[styles.touchArea, isLocked && styles.locked]}
              >
                <View style={styles.track}>
                  <Film
                    duration={duration}
                    frames={frames}
                    range={range}
                    renderFrame={renderFrame}
                    width={filmWidth}
                  />

                  {trimmer.isLengthKnown && (
                    <>
                      <View
                        style={[styles.chosenPart, trimmer.chosenPartPlace]}
                      />

                      <FilmHandle
                        {...movable}
                        handle="start"
                        held={heldPart?.part == 'start'}
                        label={words.start}
                        limits={{ start: 0, end: range.end }}
                        onFocus={trimmer.chooseStart}
                        onStep={trimmer.stepStart}
                        seconds={range.start}
                      />
                      <Playhead
                        {...movable}
                        filmWidth={filmWidth}
                        hidden={isHandleHeld || isLocked}
                        label={words.playhead}
                        limits={range}
                        onStep={trimmer.stepPlayhead}
                        playing={trimmer.isPlaying}
                        seconds={trimmer.shownPosition}
                      />
                      <FilmHandle
                        {...movable}
                        handle="end"
                        held={heldPart?.part == 'end'}
                        label={words.end}
                        limits={{ start: range.start, end: duration }}
                        onFocus={trimmer.chooseEnd}
                        onStep={trimmer.stepEnd}
                        seconds={range.end}
                      />
                    </>
                  )}
                </View>
              </View>
            </View>
          </BackSwipeHold>

          <View
            style={[
              styles.buttons,
              trimmer.isLengthKnown == false && styles.disabled,
            ]}
          >
            <PlayButton
              entrance="none"
              mark={pickPlayMark(trimmer.isPlaying)}
              onPress={trimmer.togglePlaying}
              size="lg"
            />
            <FrameSteps
              chosenHandle={trimmer.chosenHandle}
              disabled={isLocked}
              onChoose={trimmer.setChosenHandle}
              onStep={trimmer.stepChosen}
              range={range}
              words={words}
            />
          </View>
        </View>
      </PlayingDirection>
    </Entrance>
  )
}

interface HeldTimeProps {
  time: string
  // Why the handle stands still, or how it moves. Nothing in between.
  why: string | null
  share: number
  filmWidth: number
}

// Above the finger, where the finger doesn't cover it.
function HeldTime({ time, why, share, filmWidth }: HeldTimeProps) {
  const styles = useStyles(createStyles)
  const [width, setWidth] = useState(0)
  const middle = HANDLE_WIDTH + share * filmWidth
  const furthestStart = filmWidth + HANDLE_WIDTH * 2 - width
  const start = Math.max(Math.min(middle - width / 2, furthestStart), 0)

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View
      onLayout={measureWidth}
      style={[styles.heldTime, { start }, width == 0 && styles.unseen]}
    >
      <Text style={styles.heldWords}>{time}</Text>
      {why != null && <Text style={[styles.heldWords, styles.why]}>{why}</Text>}
    </View>
  )
}

const NO_FRAMES: readonly ImageSourcePropType[] = []

function pickPlayMark(isPlaying: boolean) {
  if (isPlaying) {
    return 'pause'
  }

  return 'play'
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    column: {
      width: '100%',
      gap: 10,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    heading: {
      minHeight: 28,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    time: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    length: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    unseen: {
      opacity: 0,
    },
    heldTime: {
      position: 'absolute',
      top: 0,
      height: 28,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      borderRadius: 14,
      backgroundColor: design.primary,
    },
    heldWords: {
      color: design.primaryForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      lineHeight: 18,
    },
    why: {
      fontWeight: '400',
      opacity: 0.8,
    },
    touchArea: {
      height: FILM_HEIGHT,
      paddingHorizontal: HANDLE_WIDTH,
      cursor: 'pointer',
      // The page still scrolls when a finger goes up or down here.
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    locked: {
      cursor: 'auto',
    },
    track: {
      height: FILM_HEIGHT,
      pointerEvents: 'none',
    },
    // The line above and below that joins the two handles.
    chosenPart: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      borderTopWidth: 3,
      borderBottomWidth: 3,
      borderColor: design.primary,
      pointerEvents: 'none',
    },
    buttons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: 4,
      rowGap: 10,
      marginTop: 2,
    },
  })

  return styles
}

prepareStyles(createStyles)
