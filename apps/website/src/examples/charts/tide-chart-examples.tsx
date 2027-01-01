import { View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { TideChart } from 'touchmade/tide-chart'

import copy from '@/copy/tide-chart.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { saintMaloTides } from './tide-chart-showcase'

export function TideChartExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.readingsNote} title={copy.readingsTitle}>
        <ExampleCase api={copy.tableApi} name={copy.tableName} span="half">
          <TideChart
            defaultValue={945}
            label={copy.tableLabel}
            readings={saintMaloTides}
            sunrise={387}
            sunset={1302}
          />
        </ExampleCase>

        <ExampleCase api={copy.gapApi} name={copy.gapName} span="half">
          <TideChart
            defaultValue={360}
            label={copy.gapLabel}
            longestGap={120}
            readings={gaugeReadings}
            sunrise={362}
            sunset={1254}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.unitNote} title={copy.unitTitle}>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={wholeWidth}>
            <DirectionProvider direction="rtl" entrance="none">
              <TideChart
                defaultValue={1130}
                formatHeight={writeHebrewMeters}
                words={hebrewWords}
                readings={ashdodTides}
                sunrise={341}
                sunset={1175}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.unitApi} name={copy.unitName} span="half">
          <TideChart
            defaultValue={1230}
            formatHeight={writeFeet}
            formatTime={writeTwelveHourTime}
            label={copy.unitLabel}
            readings={seattleTides}
            sunrise={328}
            sunset={1240}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.emptyNote} title={copy.emptyTitle}>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <TideChart label={copy.emptyLabel} readings={[]} size="sm" />
        </ExampleCase>

        <ExampleCase api={copy.stillApi} name={copy.stillName} span="half">
          <TideChart
            defaultValue={600}
            label={copy.stillLabel}
            readings={morningReadings}
            size="sm"
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

// A gauge in the harbor that was off from 08:00 to 13:00.
const gaugeReadings = [
  { minute: 0, height: 0.62 },
  { minute: 60, height: 0.48 },
  { minute: 120, height: 0.55 },
  { minute: 180, height: 0.94 },
  { minute: 240, height: 1.52 },
  { minute: 300, height: 2.16 },
  { minute: 360, height: 2.71 },
  { minute: 420, height: 3.02 },
  { minute: 480, height: 3.08 },
  { minute: 780, height: 0.79 },
  { minute: 840, height: 0.7 },
  { minute: 900, height: 1.02 },
  { minute: 960, height: 1.61 },
  { minute: 1020, height: 2.29 },
  { minute: 1080, height: 2.86 },
  { minute: 1140, height: 3.21 },
  { minute: 1200, height: 3.3 },
  { minute: 1260, height: 3.07 },
  { minute: 1320, height: 2.54 },
  { minute: 1380, height: 1.86 },
  { minute: 1440, height: 1.17 },
]

const seattleTides = [
  { minute: -160, height: 6.9 },
  { minute: 172, height: 5.1 },
  { minute: 402, height: 9.8 },
  { minute: 788, height: -2.4 },
  { minute: 1196, height: 11.3 },
  { minute: 1540, height: 6.2 },
]

const morningReadings = [
  { minute: 480, height: 1.4 },
  { minute: 540, height: 1.9 },
  { minute: 600, height: 2.3 },
  { minute: 660, height: 2.5 },
]

const ashdodTides = [
  { minute: -120, height: 0.42 },
  { minute: 236, height: 0.08 },
  { minute: 604, height: 0.39 },
  { minute: 962, height: 0.11 },
  { minute: 1330, height: 0.45 },
  { minute: 1690, height: 0.07 },
]

const wholeWidth = { width: '100%' } as const

const hebrewWords = {
  tideOfDay: 'הגאות באשדוד',
  highTide: 'גאות',
  lowTide: 'שפל',
  rising: 'המים עולים',
  falling: 'המים יורדים',
  risingUntil(time: string) {
    return `המים עולים עד ${time}`
  },
  fallingUntil(time: string) {
    return `המים יורדים עד ${time}`
  },
}

function writeHebrewMeters(height: number): string {
  return `${height.toFixed(2)} מ׳`
}

function writeFeet(height: number): string {
  return `${height.toFixed(1)} ft`
}

function writeTwelveHourTime(minute: number): string {
  const hour = Math.floor(minute / 60)
  const shownHour = ((hour + 11) % 12) + 1
  const shownMinute = String(minute % 60).padStart(2, '0')

  if (hour < 12) {
    return `${shownHour}:${shownMinute} am`
  }

  return `${shownHour}:${shownMinute} pm`
}
