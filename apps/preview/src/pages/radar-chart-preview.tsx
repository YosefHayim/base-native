import { RadarChart, type RadarScore } from 'base-native/radar-chart'
import copy from '@/copy/radar-chart.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function RadarChartPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase api={copy.scoresApi} name={copy.scoresName} span="half">
          <RadarChart entrance="none" scores={sampleScores} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
