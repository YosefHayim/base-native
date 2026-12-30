import { StyleSheet, View } from 'react-native'

import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { IntervalPlace, IntervalStep } from './interval-timer-plan'

interface IntervalTimerBarProps {
  steps: readonly IntervalStep[]
  place: IntervalPlace
}

// The whole workout in one line: a high part for work, a low one for rest, each
// as wide as it is long.
export function IntervalTimerBar({ steps, place }: IntervalTimerBarProps) {
  const styles = useStyles(createStyles)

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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bar: {
      height: 10,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    step: {
      height: 4,
      flexBasis: 0,
      overflow: 'hidden',
      borderRadius: 3,
      backgroundColor: design.secondary,
    },
    workStep: {
      height: 10,
    },
    done: {
      height: '100%',
      backgroundColor: design.primary,
    },
    doneRest: {
      opacity: 0.4,
    },
  })

  return styles
}

prepareStyles(createStyles)
