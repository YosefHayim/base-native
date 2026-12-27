import { Checkbox } from 'base-native/checkbox'
import type { Design } from 'base-native/design'
import { prepareLooks, useDesign, useLooks } from 'base-native/design-provider'
import { readVisit } from 'base-native/illustration-motion'
import { Animated, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import copy from '@/copy/home.json'
import { docsColors, pickCodeFont, readDeviceColor } from '@/docs/docs-colors'

import { FactPlate } from './fact-plate'
import {
  type FactScene,
  type FactSceneProps,
  type FactStory,
  useBeat,
  useMotion,
} from './fact-story'

const SECONDS = 7.4

const TESTS_RESTART_AT = 0.3

// What stands between the quotes, from one moment to the next.
const typedWords = [
  { start: 0, word: 'hold' },
  { start: 0.6, word: 'hol' },
  { start: 0.68, word: 'ho' },
  { start: 0.76, word: 'h' },
  { start: 0.84, word: '' },
  { start: 1.1, word: 'p' },
  { start: 1.24, word: 'pr' },
  { start: 1.36, word: 'pre' },
  { start: 1.5, word: 'pres' },
  { start: 1.62, word: 'press' },
  { start: 4, word: 'pres' },
  { start: 4.08, word: 'pre' },
  { start: 4.16, word: 'pr' },
  { start: 4.24, word: 'p' },
  { start: 4.32, word: '' },
  { start: 4.55, word: 'h' },
  { start: 4.69, word: 'ho' },
  { start: 4.81, word: 'hol' },
  { start: 4.95, word: 'hold' },
]

const PROBLEM = {
  leaves: { start: 1.95, end: 2.1 },
  returns: { start: 3.85, end: 4 },
}

const testsPassAt = [5.5, 5.95, 6.4]

// A word that the type doesn't know is refused at once, in TypeScript's own
// words. Below are three behaviors that the control's stories test.
function TypesAndTestsPicture({ story }: FactSceneProps) {
  const looks = useLooks(describeLooks)
  const word = useBeat(story, readWord)
  const isTyping = useBeat(story, readIsTyping)
  const passedCount = useBeat(story, readPassedCount)
  const problem = useMotion(story, readProblem)

  return (
    <>
      <FactPlate style={looks.editor}>
        <Text style={looks.code}>{'<'}</Text>
        <Text style={[looks.code, looks.component]}>ConfirmSlider</Text>
        <Text style={looks.code}>{' gesture='}</Text>
        <View style={looks.word}>
          <Text style={[looks.code, looks.string]}>{`"${word}`}</Text>
          <View style={[looks.caret, isTyping == false && looks.hidden]} />
          <Text style={[looks.code, looks.string]}>{'"'}</Text>
          <Animated.View style={[looks.squiggle, { opacity: problem }]}>
            <Squiggle />
          </Animated.View>
        </View>
        <Text style={looks.code}>{' />'}</Text>
      </FactPlate>

      <View style={looks.tests}>
        {copy.testNames.map(function showTest(testName, position) {
          const hasPassed = position < passedCount

          return (
            <View
              key={testName}
              style={[looks.test, position > 0 && looks.laterTest]}
            >
              <Checkbox checked={hasPassed} entrance="none" />
              <Text style={[looks.testName, hasPassed && looks.passedTest]}>
                {testName}
              </Text>
            </View>
          )
        })}
      </View>

      <ProblemNote story={story} />
    </>
  )
}

function ProblemNote({ story }: { story: FactStory }) {
  const looks = useLooks(describeLooks)
  const opacity = useMotion(story, readProblem)
  const rise = useMotion(story, readProblemRise)

  return (
    <Animated.View
      style={[looks.problem, { opacity, transform: [{ translateY: rise }] }]}
    >
      <Text style={looks.problemWords}>{copy.typeProblem}</Text>
    </Animated.View>
  )
}

function Squiggle() {
  const design = useDesign()

  return (
    <Svg height={5} width="100%">
      <Path
        d={SQUIGGLE}
        fill="none"
        stroke={design.destructive}
        strokeWidth={1.4}
      />
    </Svg>
  )
}

const SQUIGGLE =
  'M0 3.5q2-3.5 4 0t4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0'

function readWord(seconds: number): string {
  const typed = typedWords.findLast(function hasStarted({ start }) {
    return start <= seconds
  })

  return typed?.word ?? ''
}

function readIsTyping(seconds: number): boolean {
  return seconds > TESTS_RESTART_AT && seconds < 5.3
}

function readPassedCount(seconds: number): number {
  if (seconds < TESTS_RESTART_AT) {
    return testsPassAt.length
  }

  const passed = testsPassAt.filter(function hasPassed(start) {
    return start <= seconds
  })

  return passed.length
}

function readProblem(seconds: number): number {
  return readVisit(seconds, PROBLEM)
}

function readProblemRise(seconds: number): number {
  return 6 * (1 - readProblem(seconds))
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    editor: {
      top: 22,
      left: 20,
      width: 296,
      height: 50,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
    },
    code: {
      color: design.mutedForeground,
      fontFamily: pickCodeFont(),
      fontSize: 12.5,
      lineHeight: 20,
    },
    component: {
      color: docsColors.codeName,
    },
    string: {
      color: docsColors.codeText,
    },
    word: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    caret: {
      width: 1.5,
      height: 16,
      marginHorizontal: -0.75,
      backgroundColor: design.primaryInk,
    },
    hidden: {
      opacity: 0,
    },
    squiggle: {
      position: 'absolute',
      right: 0,
      bottom: -3,
      left: 0,
      overflow: 'hidden',
    },
    tests: {
      position: 'absolute',
      top: 88,
      left: 36,
      width: 264,
    },
    test: {
      height: 42,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    laterTest: {
      borderTopWidth: 1,
      borderTopColor: docsColors.hairline,
    },
    testName: {
      color: docsColors.faint,
      fontSize: 14,
    },
    passedTest: {
      color: design.foreground,
    },
    problem: {
      position: 'absolute',
      top: 82,
      left: 20,
      width: 296,
      paddingHorizontal: 12,
      paddingVertical: 11,
      borderWidth: 1,
      borderColor: docsColors.hairline,
      borderRadius: 12,
      borderCurve: 'continuous',
      backgroundColor: readDeviceColor('plate'),
      boxShadow: docsColors.floatShadow,
    },
    problemWords: {
      color: design.foreground,
      fontFamily: pickCodeFont(),
      fontSize: 11,
      lineHeight: 18,
    },
  })

  return looks
}

prepareLooks(describeLooks)

export const typesAndTestsScene: FactScene = {
  seconds: SECONDS,
  Picture: TypesAndTestsPicture,
}
