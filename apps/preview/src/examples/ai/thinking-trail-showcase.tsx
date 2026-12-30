import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Entrance } from 'touchmade/entrance'
import { type ThinkingStep, ThinkingTrail } from 'touchmade/thinking-trail'

import copy from '@/copy/thinking-trail.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface TrainSearchStep {
  id: string
  kind: ThinkingStep['kind']
  runningTitle: string
  doneTitle: string
  description: string
  timeLabel: string
}

interface TrainStopProps {
  time: string
  place: string
  note: string
}

const STEP_MILLISECONDS = 1700

const TRAIN_SEARCH_STEPS: readonly TrainSearchStep[] = [
  {
    id: 'search',
    kind: 'search',
    runningTitle: copy.showcaseSearching,
    doneTitle: copy.showcaseSearched,
    description: copy.showcaseSearchNote,
    timeLabel: copy.showcaseSearchTime,
  },
  {
    id: 'notices',
    kind: 'read',
    runningTitle: copy.showcaseReading,
    doneTitle: copy.showcaseRead,
    description: copy.showcaseReadNote,
    timeLabel: copy.showcaseReadTime,
  },
  {
    id: 'compare',
    kind: 'think',
    runningTitle: copy.showcaseComparing,
    doneTitle: copy.showcaseCompared,
    description: copy.showcaseCompareNote,
    timeLabel: copy.showcaseCompareTime,
  },
  {
    id: 'seats',
    kind: 'run',
    runningTitle: copy.showcaseChecking,
    doneTitle: copy.showcaseChecked,
    description: copy.showcaseCheckNote,
    timeLabel: copy.showcaseCheckTime,
  },
  {
    id: 'answer',
    kind: 'write',
    runningTitle: copy.showcaseWriting,
    doneTitle: copy.showcaseWritten,
    description: copy.showcaseWriteNote,
    timeLabel: copy.showcaseWriteTime,
  },
]

export function ThinkingTrailShowcase() {
  const [runningPosition, setRunningPosition] = useState(3)
  const [isAnswerShown, setIsAnswerShown] = useState(false)
  const isAnswered = runningPosition == TRAIN_SEARCH_STEPS.length

  useEffect(
    function finishStepAfterAWhile() {
      if (isAnswered) {
        return
      }

      const stepTimer = setTimeout(function finishStep() {
        setRunningPosition(runningPosition + 1)
      }, STEP_MILLISECONDS)

      return function stopStep() {
        clearTimeout(stepTimer)
      }
    },
    [isAnswered, runningPosition],
  )

  function showAnswerAfterFold(isTrailOpen: boolean) {
    if (isAnswered && isTrailOpen == false) {
      setIsAnswerShown(true)
    }
  }

  function runAgain() {
    setIsAnswerShown(false)
    setRunningPosition(0)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.question}>
        <Text style={styles.questionWords}>{copy.showcaseQuestion}</Text>
      </View>

      <View style={styles.reply}>
        <ThinkingTrail
          doneLabel={copy.showcaseDone}
          onOpenChange={showAnswerAfterFold}
          steps={listStepsSoFar(runningPosition)}
        />

        {isAnswerShown && (
          <Entrance preset="rise">
            <TrainAnswer />
          </Entrance>
        )}
      </View>

      <Button
        disabled={isAnswered == false}
        entrance="none"
        label={copy.showcaseAgain}
        onPress={runAgain}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

function TrainAnswer() {
  return (
    <View style={styles.answer}>
      <View style={styles.answerHeading}>
        <Text style={styles.answerTitle}>{copy.showcaseAnswerTitle}</Text>
        <Text style={styles.answerWords}>{copy.showcaseAnswer}</Text>
      </View>

      <View style={styles.train}>
        <TrainStop
          note={copy.showcaseLeaveNote}
          place={copy.showcaseLeavePlace}
          time={copy.showcaseLeaveTime}
        />
        <TrainStop
          note={copy.showcaseArriveNote}
          place={copy.showcaseArrivePlace}
          time={copy.showcaseArriveTime}
        />
      </View>
    </View>
  )
}

function TrainStop({ time, place, note }: TrainStopProps) {
  return (
    <View style={styles.stop}>
      <Text style={styles.stopTime}>{time}</Text>
      <Text style={styles.stopPlace}>{place}</Text>
      <Text style={styles.stopNote}>{note}</Text>
    </View>
  )
}

function listStepsSoFar(runningPosition: number): ThinkingStep[] {
  const stepsSoFar = TRAIN_SEARCH_STEPS.slice(0, runningPosition + 1)

  return stepsSoFar.map(function toThinkingStep(step, stepPosition) {
    if (stepPosition == runningPosition) {
      return {
        id: step.id,
        kind: step.kind,
        title: step.runningTitle,
        state: 'running',
      }
    }

    return {
      id: step.id,
      kind: step.kind,
      title: step.doneTitle,
      description: step.description,
      timeLabel: step.timeLabel,
      state: 'done',
    }
  })
}

const styles = StyleSheet.create({
  question: {
    maxWidth: '86%',
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderBottomEndRadius: 6,
    borderCurve: 'continuous',
    backgroundColor: design.secondary,
  },
  questionWords: {
    color: design.secondaryForeground,
    fontSize: 15,
    lineHeight: 21,
  },
  // As high as the open trail, so the button below stays in its place.
  reply: {
    minHeight: 324,
    gap: 16,
  },
  answer: {
    gap: 16,
  },
  answerHeading: {
    gap: 4,
  },
  answerTitle: {
    color: design.foreground,
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  answerWords: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  train: {
    gap: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  stop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
  },
  stopTime: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  stopPlace: {
    flex: 1,
    color: design.foreground,
    fontSize: 15,
  },
  stopNote: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
})
