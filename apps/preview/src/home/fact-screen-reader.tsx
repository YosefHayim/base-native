import { Button } from 'base-native/button'
import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { readSoftShare, readVisit } from 'base-native/illustration-motion'
import { Slider } from 'base-native/slider'
import { Switch } from 'base-native/switch'
import { Animated, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/home.json'

import { FactPlate } from './fact-plate'
import {
  type FactScene,
  type FactSceneProps,
  type FactStory,
  useBeat,
  useMotion,
} from './fact-story'

const SECONDS = 8.4
const ROW_HEIGHT = 46

const TURNS_OFF_AT = 0.7
const GOES_TO_SLIDER = { start: 1.9, end: 2.3 }
const GOES_TO_BUTTON = { start: 4.1, end: 4.5 }
const GOES_TO_SWITCH = { start: 5.7, end: 6.2 }
const TURNS_ON_AT = 7.6

// A double tap before each turn of the switch.
const TOUCHES = [
  TURNS_OFF_AT - 0.36,
  TURNS_OFF_AT - 0.12,
  TURNS_ON_AT - 0.36,
  TURNS_ON_AT - 0.12,
]
const SECONDS_PER_WORD = 0.2

interface HeardWords {
  start: number
  words: string
  // After a double tap only the last word is new.
  isSpokenAtOnce: boolean
}

const heardWords: HeardWords[] = [
  { start: 0, words: copy.heardOn, isSpokenAtOnce: true },
  { start: TURNS_OFF_AT, words: copy.heardOff, isSpokenAtOnce: true },
  { start: 2.2, words: copy.heardSlider, isSpokenAtOnce: false },
  { start: 4.4, words: copy.heardButton, isSpokenAtOnce: false },
  { start: 6.1, words: copy.heardOff, isSpokenAtOnce: false },
  { start: TURNS_ON_AT, words: copy.heardOn, isSpokenAtOnce: true },
]

// The focus frame of a screen reader walks over real controls, and the bar
// below shows what it says.
function ScreenReaderPicture({ story }: FactSceneProps) {
  const looks = useLooks(describeLooks)
  const isOn = useBeat(story, readIsOn)
  const frameDown = useMotion(story, readFrameDown)

  return (
    <>
      <FactPlate style={looks.plate}>
        <View style={looks.row}>
          <Text style={looks.label}>{copy.weeklyReport}</Text>
          <View>
            <Switch checked={isOn} entrance="none" onCheckedChange={ignore} />
            <DoubleTap story={story} />
          </View>
        </View>

        <View style={looks.row}>
          <Text style={looks.label}>{copy.heardVolume}</Text>
          <View style={looks.slider}>
            <Slider entrance="none" value={VOLUME} />
          </View>
        </View>

        <View style={looks.row}>
          <Button
            entrance="none"
            label={copy.saveChanges}
            style={looks.button}
            variant="secondary"
          />
        </View>

        <Animated.View
          style={[looks.focus, { transform: [{ translateY: frameDown }] }]}
        />
      </FactPlate>

      <SpokenWords story={story} />
    </>
  )
}

function DoubleTap({ story }: { story: FactStory }) {
  const looks = useLooks(describeLooks)
  const strength = useMotion(story, readTouch)

  return <Animated.View style={[looks.tap, { opacity: strength }]} />
}

function SpokenWords({ story }: { story: FactStory }) {
  const looks = useLooks(describeLooks)
  const words = useBeat(story, readSpokenWords)

  return (
    <View style={looks.speech}>
      <View style={looks.voice}>
        {voiceBars.map(function showBar(readHeight, position) {
          return (
            <VoiceBar
              key={VOICE_RESTS[position]}
              readHeight={readHeight}
              story={story}
            />
          )
        })}
      </View>
      <Text numberOfLines={1} style={looks.speechWords}>
        {words}
      </Text>
    </View>
  )
}

interface VoiceBarProps {
  story: FactStory
  readHeight: (seconds: number) => number
}

function VoiceBar({ story, readHeight }: VoiceBarProps) {
  const looks = useLooks(describeLooks)
  const height = useMotion(story, readHeight)

  return (
    <Animated.View
      style={[looks.voiceBar, { transform: [{ scaleY: height }] }]}
    />
  )
}

function ignore() {}

const VOLUME = [60]

function readIsOn(seconds: number): boolean {
  return seconds < TURNS_OFF_AT || seconds >= TURNS_ON_AT
}

function readFrameDown(seconds: number): number {
  const rowsDown =
    readSoftShare(seconds, GOES_TO_SLIDER) +
    readSoftShare(seconds, GOES_TO_BUTTON) -
    2 * readSoftShare(seconds, GOES_TO_SWITCH)

  return rowsDown * ROW_HEIGHT
}

// How strongly a finger is seen on the switch.
function readTouch(seconds: number): number {
  const touches = TOUCHES.map(function readOneTouch(start) {
    return readVisit(seconds, {
      leaves: { start, end: start + 0.06 },
      returns: { start: start + 0.1, end: start + 0.2 },
    })
  })

  return Math.max(...touches) * 0.24
}

function findHeard(seconds: number): HeardWords | undefined {
  return heardWords.findLast(function hasStarted(heard) {
    return heard.start <= seconds
  })
}

function readSpokenWords(seconds: number): string {
  const heard = findHeard(seconds)

  if (heard == null) {
    return copy.heardOn
  }

  if (heard.isSpokenAtOnce) {
    return heard.words
  }

  const spokenCount = Math.ceil((seconds - heard.start) / SECONDS_PER_WORD)

  return heard.words.split(' ').slice(0, spokenCount).join(' ')
}

function readIsSpeaking(seconds: number): boolean {
  const heard = findHeard(seconds)

  if (heard == null || heard.start == 0) {
    return false
  }

  const spokenSeconds = seconds - heard.start

  if (heard.isSpokenAtOnce) {
    return spokenSeconds < 0.5
  }

  return spokenSeconds < heard.words.split(' ').length * SECONDS_PER_WORD
}

const VOICE_RESTS = [0.4, 0.75, 1, 0.55]

const voiceBars = VOICE_RESTS.map(function createVoiceBar(rest, position) {
  return function readHeight(seconds: number): number {
    if (readIsSpeaking(seconds) == false) {
      return rest
    }

    return 0.3 + 0.7 * Math.abs(Math.sin(seconds * 9 + position * 1.3))
  }
})

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    plate: {
      top: 18,
      left: 28,
      width: 280,
      paddingHorizontal: 8,
      paddingVertical: 8,
    },
    row: {
      height: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
    },
    label: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '500',
    },
    slider: {
      width: 132,
    },
    button: {
      flex: 1,
    },
    focus: {
      position: 'absolute',
      top: 8,
      left: 8,
      right: 8,
      height: ROW_HEIGHT,
      borderWidth: 2.5,
      borderColor: design.primaryInk,
      borderRadius: 12,
      borderCurve: 'continuous',
    },
    tap: {
      position: 'absolute',
      top: -9,
      left: -1,
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: design.foreground,
    },
    speech: {
      position: 'absolute',
      right: 28,
      bottom: 14,
      left: 28,
      height: 34,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 14,
      borderRadius: 12,
      borderCurve: 'continuous',
      backgroundColor: design.viewerBackground,
    },
    speechWords: {
      color: design.viewerInk,
      fontSize: 13,
      fontWeight: '500',
    },
    voice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    voiceBar: {
      width: 2,
      height: 14,
      borderRadius: 1,
      backgroundColor: design.viewerInk,
    },
  })

  return looks
}

prepareLooks(describeLooks)

export const screenReaderScene: FactScene = {
  seconds: SECONDS,
  Picture: ScreenReaderPicture,
}
