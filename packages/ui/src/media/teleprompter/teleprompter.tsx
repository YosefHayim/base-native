import { useId } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { neverScrolls } from '../device/web-touches'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Icon, type IconName } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import {
  Speech,
  type TeleprompterProps,
  useTeleprompter,
} from './teleprompter-parts'
import { PlaceLine } from './teleprompter-place-line'
import { ThumbWheel } from './teleprompter-wheel'

export type { TeleprompterSize } from './teleprompter-parts'
export type { TeleprompterWords } from './teleprompter-words'

export function Teleprompter(settings: TeleprompterProps) {
  const { size = 'md', mirrored = false, style } = settings
  const { fontSize, lineHeight } = LETTERS[size]
  const prompter = useTeleprompter(settings, {
    lineHeight,
    linesAbove: LINES_ABOVE,
  })
  const styles = useStyles(createStyles)
  const { words, isEmpty, readingDown } = prompter

  return (
    <View style={[styles.prompter, style]}>
      <View style={styles.stage}>
        <View
          {...prompter.textTouches}
          style={[styles.window, mirrored && styles.mirrored]}
        >
          <View style={prompter.textPlace}>
            <Speech
              lineHeight={lineHeight}
              onMeasure={prompter.rememberHeight}
              paragraphs={prompter.paragraphs}
              textStyle={[styles.speech, LETTERS[size]]}
            />
            {isEmpty && (
              <Text style={[styles.empty, { fontSize, lineHeight }]}>
                {words.empty}
              </Text>
            )}
          </View>
          <Fades height={readingDown} />
          <ReadingMark down={readingDown + lineHeight / 2} />
        </View>

        <View style={styles.rail}>
          <ThumbWheel
            label={words.pace}
            onChange={prompter.changePace}
            scale={prompter.scale}
            spokenValue={words.spokenPace(prompter.wordsPerMinute)}
            value={prompter.wordsPerMinute}
          />
          <View style={styles.pace}>
            <Text
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
              style={styles.paceNumber}
            >
              {prompter.wordsPerMinute}
            </Text>
            <Text
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
              style={styles.quiet}
            >
              {words.paceUnit}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.bar}>
        <Pressable
          accessibilityLabel={prompter.playWords}
          accessibilityRole="button"
          disabled={isEmpty}
          onPress={prompter.togglePlaying}
          style={[styles.play, isEmpty && styles.playWithoutText]}
        >
          <PlayMark isAtEnd={prompter.isAtEnd} isReading={prompter.isReading} />
        </Pressable>

        <PlaceLine
          label={words.place}
          onChange={prompter.setPlace}
          onHoldChange={prompter.setIsHeld}
          place={prompter.place}
          spokenPlace={words.timeLeft(prompter.timeLeft)}
          wordCount={prompter.wordCount}
        />

        <Text numberOfLines={1} style={styles.time}>
          {prompter.timeLeft}
        </Text>
      </View>
    </View>
  )
}

// The words come out of the dark and go back into it.
function Fades({ height }: { height: number }) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  // A paint address breaks on the colons that useId puts in.
  const drawingId = useId().replaceAll(':', '')
  const aboveId = `prompter-above-${drawingId}`
  const belowId = `prompter-below-${drawingId}`

  return (
    <>
      <View style={[styles.fade, styles.fadeAbove, { height }]}>
        <Svg height="100%" width="100%">
          <Defs>
            <LinearGradient id={aboveId} x1="0" x2="0" y1="0" y2="1">
              <Stop offset="0" stopColor={design.viewerBackground} />
              <Stop
                offset="0.7"
                stopColor={design.viewerBackground}
                stopOpacity={0.5}
              />
              <Stop
                offset="1"
                stopColor={design.viewerBackground}
                stopOpacity={0}
              />
            </LinearGradient>
          </Defs>
          <Rect fill={`url(#${aboveId})`} height="100%" width="100%" />
        </Svg>
      </View>
      <View style={[styles.fade, styles.fadeBelow]}>
        <Svg height="100%" width="100%">
          <Defs>
            <LinearGradient id={belowId} x1="0" x2="0" y1="0" y2="1">
              <Stop
                offset="0"
                stopColor={design.viewerBackground}
                stopOpacity={0}
              />
              <Stop offset="0.85" stopColor={design.viewerBackground} />
            </LinearGradient>
          </Defs>
          <Rect fill={`url(#${belowId})`} height="100%" width="100%" />
        </Svg>
      </View>
    </>
  )
}

function ReadingMark({ down }: { down: number }) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()

  return (
    <View
      style={[
        styles.mark,
        { top: down - MARK_HEIGHT / 2 },
        isRightToLeft && styles.mirrored,
      ]}
    >
      <Svg height={MARK_HEIGHT} viewBox="0 0 9 14" width={9}>
        <Path d="M0 0.5 L8 7 L0 13.5 Z" fill={design.viewerInk} />
      </Svg>
    </View>
  )
}

interface PlayState {
  isReading: boolean
  isAtEnd: boolean
}

function PlayMark({ isReading, isAtEnd }: PlayState) {
  const design = useDesign()

  return (
    <Icon
      color={design.viewerBackground}
      height={20}
      name={pickPlayIcon({ isReading, isAtEnd })}
      width={20}
    />
  )
}

function pickPlayIcon({ isReading, isAtEnd }: PlayState): IconName {
  if (isAtEnd) {
    return 'refresh'
  }

  if (isReading) {
    return 'pause'
  }

  return 'play'
}

const EDGE_ON_BLACK = 'rgba(255, 255, 255, 0.14)'
const LINES_ABOVE = 1.5
const MARK_HEIGHT = 14

const LETTERS = {
  sm: { fontSize: 20, lineHeight: 28 },
  md: { fontSize: 26, lineHeight: 36 },
  lg: { fontSize: 36, lineHeight: 48 },
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // A teleprompter is white on black in every theme, so the eyes find the words.
    prompter: {
      width: '100%',
      height: 340,
      overflow: 'hidden',
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.viewerBackground,
      borderWidth: 1,
      borderColor: EDGE_ON_BLACK,
    },
    stage: {
      flex: 1,
      flexDirection: 'row',
    },
    window: {
      flex: 1,
      overflow: 'hidden',
      paddingStart: 24,
      paddingEnd: 8,
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    speech: {
      color: design.viewerInk,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    empty: {
      color: design.viewerInk,
      opacity: 0.6,
    },
    fade: {
      position: 'absolute',
      start: 0,
      end: 0,
      pointerEvents: 'none',
    },
    fadeAbove: {
      top: 0,
    },
    fadeBelow: {
      bottom: 0,
      height: '45%',
    },
    mark: {
      position: 'absolute',
      start: 8,
      pointerEvents: 'none',
    },
    rail: {
      width: 60,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingTop: 12,
    },
    pace: {
      alignItems: 'center',
    },
    paceNumber: {
      color: design.viewerInk,
      fontSize: 17,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 22,
    },
    quiet: {
      color: design.viewerInk,
      fontSize: 12,
      lineHeight: 16,
      opacity: 0.7,
    },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      // Over the edge of the text, where a part of a pixel could stay bright.
      marginTop: -2,
      backgroundColor: design.viewerBackground,
      paddingVertical: 10,
      paddingHorizontal: 12,
    },
    play: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 22,
      backgroundColor: design.viewerInk,
      // The ring of the page is too dark on black.
      outlineColor: design.viewerInk,
    },
    playWithoutText: {
      opacity: design.disabledOpacity,
    },
    time: {
      minWidth: 36,
      color: design.viewerInk,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
