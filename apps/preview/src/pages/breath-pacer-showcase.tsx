import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { BreathPacer } from 'touchmade/breath-pacer'
import { design } from 'touchmade/design'

import copy from '@/copy/breath-pacer.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

type EveningStep = 'ready' | 'breathing' | 'paused' | 'done'

const ROUND_COUNT = 4

const sleepPattern = { in: 4, holdFull: 7, out: 8 }

export function BreathPacerShowcase() {
  const [step, setStep] = useState<EveningStep>('ready')
  const [finishedRounds, setFinishedRounds] = useState(0)

  function changeRunning(isRunning: boolean) {
    if (isRunning == false) {
      setStep('paused')
      return
    }

    if (step != 'paused') {
      setFinishedRounds(0)
    }

    setStep('breathing')
  }

  function finish() {
    setStep('done')
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <BreathPacer
        onFinish={finish}
        onRoundEnd={setFinishedRounds}
        onRunningChange={changeRunning}
        pattern={sleepPattern}
        rounds={ROUND_COUNT}
        running={step == 'breathing'}
        words={{ start: pickStartLabel(step) }}
      />

      <View style={looks.under}>
        <Text style={looks.rounds}>{describeRounds(step, finishedRounds)}</Text>
        <Text style={looks.line}>{pickHint(step)}</Text>
      </View>
    </ShowcaseSheet>
  )
}

function describeRounds(step: EveningStep, finishedRounds: number) {
  switch (step) {
    case 'ready':
      return copy.showcaseReady

    case 'done':
      return copy.showcaseDone

    case 'breathing':
    case 'paused':
      return `${copy.showcaseRound} ${finishedRounds + 1} ${copy.showcaseOf} ${ROUND_COUNT}`
  }
}

function pickHint(step: EveningStep) {
  switch (step) {
    case 'ready':
      return copy.showcaseReadyHint

    case 'breathing':
      return copy.showcaseBreathingHint

    case 'paused':
      return copy.showcasePausedHint

    case 'done':
      return copy.showcaseDoneHint
  }
}

function pickStartLabel(step: EveningStep) {
  switch (step) {
    case 'ready':
    case 'breathing':
      return copy.showcaseBegin

    case 'paused':
      return copy.showcaseGoOn

    case 'done':
      return copy.showcaseAgain
  }
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  under: {
    alignItems: 'center',
    gap: 2,
  },
  rounds: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 22,
    fontVariant: ['tabular-nums'],
  },
})
