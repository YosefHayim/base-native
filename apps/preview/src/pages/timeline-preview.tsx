import { Timeline, type TimelineMoment } from 'base-native/timeline'
import { useEffect } from 'react'
import copy from '@/copy/timeline.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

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

export function TimelinePreview() {
  useEffect(installThemeColors, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase api={copy.shipmentApi} name={copy.shipment} span="full">
          <Timeline entrance="none" moments={shipmentMoments} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
