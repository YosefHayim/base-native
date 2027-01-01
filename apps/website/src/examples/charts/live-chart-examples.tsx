import { View } from 'react-native'
import { LiveChart } from 'touchmade/live-chart'

import copy from '@/copy/live-chart.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  createPoints,
  readPulse,
  readVibration,
  readWaterLevel,
  useLiveFeed,
} from './live-chart-feed'

const MANY_VALUES = 5000

const riverPoints = createPoints(40, {
  readValue: readWaterLevel,
  milliseconds: 1000,
})

export function LiveChartExamples() {
  const { picture: machinePicture, points: machinePoints } = useLiveFeed({
    readValue: readVibration,
    milliseconds: 100,
    startCount: MANY_VALUES,
  })
  const { picture: pulsePicture, points: pulsePoints } = useLiveFeed({
    readValue: readPulse,
    milliseconds: 1000,
    startCount: 90,
  })

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.manyApi} name={copy.manyName} span="full">
          <View ref={machinePicture} style={FULL_WIDTH}>
            <LiveChart
              entrance="none"
              formatValue={writeVibration}
              label={copy.manyLabel}
              points={machinePoints}
              seconds={500}
            />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.beatApi} name={copy.beatName} span="half">
          <View ref={pulsePicture} style={FULL_WIDTH}>
            <LiveChart
              entrance="none"
              formatValue={writePulse}
              label={copy.beatLabel}
              max={120}
              min={40}
              points={pulsePoints}
            />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.lostApi} name={copy.lostName} span="half">
          <LiveChart
            connected={false}
            entrance="none"
            formatValue={writeLevel}
            label={copy.lostLabel}
            points={riverPoints}
          />
        </ExampleCase>

        <ExampleCase api={copy.firstApi} name={copy.firstName} span="half">
          <LiveChart entrance="none" label={copy.firstLabel} points={[]} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const FULL_WIDTH = { width: '100%' } as const

function writeVibration(amount: number) {
  return copy.manyUnit.replace('{amount}', amount.toFixed(1))
}

function writePulse(amount: number) {
  return copy.beatUnit.replace('{amount}', String(amount))
}

function writeLevel(amount: number) {
  return copy.lostUnit.replace('{amount}', String(amount))
}
