import { RadarChart, type RadarScore } from 'touchmade/radar-chart'
import copy from '@/copy/radar-chart.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const clarityPortion = 0.92
const pacePortion = 0.64
const carePortion = 0.78
const craftPortion = 0.5
const reachPortion = 0.84

const sampleScores: readonly RadarScore[] = [
  { label: copy.clarity, portion: clarityPortion },
  { label: copy.pace, portion: pacePortion },
  { label: copy.care, portion: carePortion },
  { label: copy.craft, portion: craftPortion },
  { label: copy.reach, portion: reachPortion },
]

export function RadarChartExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.scoresApi} name={copy.scoresName} span="half">
          <RadarChart entrance="none" scores={sampleScores} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
