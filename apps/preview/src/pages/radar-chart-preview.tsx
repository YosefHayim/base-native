import { RadarChart, type RadarScore } from 'base-native/radar-chart'
import copy from '@/copy/radar-chart.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const sampleScores: readonly RadarScore[] = [
  { label: copy.clarity, portion: 0.92 },
  { label: copy.pace, portion: 0.64 },
  { label: copy.care, portion: 0.78 },
  { label: copy.craft, portion: 0.5 },
  { label: copy.reach, portion: 0.84 },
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
