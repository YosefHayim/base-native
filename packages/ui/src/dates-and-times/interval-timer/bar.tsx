import { View } from 'react-native'

import type { IntervalTimerLooks } from './interval-timer-parts'
import type { IntervalPlace, IntervalStep } from './interval-timer-plan'

interface IntervalTimerBarProps {
  steps: readonly IntervalStep[]
  place: IntervalPlace
  looks: IntervalTimerLooks
}

// The whole workout in one line: a high part for work, a low one for rest, each
// as wide as it is long.
export function IntervalTimerBar({
  steps,
  place,
  looks: styles,
}: IntervalTimerBarProps) {
  function readDoneShare(step: IntervalStep, index: number) {
    if (index < place.index) {
      return 1
    }

    if (index > place.index) {
      return 0
    }

    return 1 - place.secondsLeft / step.seconds
  }

  return (
    <View aria-hidden={true} style={styles.bar}>
      {steps.map(function drawStep(step, index) {
        const doneShare = readDoneShare(step, index)
        const isWork = step.kind == 'work'

        return (
          <View
            // Two rounds are the same in everything but their place.
            // biome-ignore lint/suspicious/noArrayIndexKey: see above
            key={index}
            style={[
              styles.step,
              isWork && styles.workStep,
              { flexGrow: step.seconds },
            ]}
          >
            <View
              style={[
                styles.done,
                isWork == false && styles.doneRest,
                { width: `${doneShare * 100}%` },
              ]}
            />
          </View>
        )
      })}
    </View>
  )
}
