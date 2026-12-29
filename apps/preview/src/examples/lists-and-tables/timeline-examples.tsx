import { useEffect } from 'react'
import { Timeline, type TimelineMoment } from 'touchmade/timeline'
import copy from '@/copy/timeline.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

installThemeColors()

const shipmentMoments: readonly TimelineMoment[] = [
  {
    id: 'placed',
    title: copy.placedTitle,
    detail: copy.placedDetail,
    whenLabel: copy.placedWhen,
    status: 'done',
  },
  {
    id: 'packed',
    title: copy.packedTitle,
    detail: copy.packedDetail,
    whenLabel: copy.packedWhen,
    status: 'done',
  },
  {
    id: 'shipped',
    title: copy.shippedTitle,
    detail: copy.shippedDetail,
    whenLabel: copy.shippedWhen,
    status: 'current',
  },
  {
    id: 'arrived',
    title: copy.arrivedTitle,
    detail: copy.arrivedDetail,
    whenLabel: copy.arrivedWhen,
    status: 'upcoming',
  },
]

export function TimelineExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.shipmentApi} name={copy.shipment} span="full">
          <Timeline entrance="none" moments={shipmentMoments} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
