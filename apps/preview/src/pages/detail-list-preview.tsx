import { Badge } from 'base-native/badge'
import { type Detail, DetailList } from 'base-native/detail-list'
import { StyleSheet } from 'react-native'

import copy from '@/copy/detail-list.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const PAYMENT_DETAILS: readonly Detail[] = [
  {
    label: copy.statusLabel,
    value: copy.statusValue,
    content: <Badge entrance="none">{copy.statusValue}</Badge>,
  },
  { label: copy.dateLabel, value: copy.dateValue },
  { label: copy.noteLabel, value: null },
]

export function DetailListPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.wideNote} title={copy.wideTitle}>
        <SampleCase api={copy.wideApi} name={copy.wideName} span="full">
          <DetailList
            details={copy.contactDetails}
            entrance="none"
            style={looks.wide}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.valuesNote} title={copy.valuesTitle}>
        <SampleCase api={copy.longApi} name={copy.longName} span="half">
          <DetailList
            columns="one"
            details={copy.bankDetails}
            entrance="none"
            style={looks.narrow}
          />
        </SampleCase>

        <SampleCase api={copy.contentApi} name={copy.contentName} span="half">
          <DetailList
            columns="one"
            details={PAYMENT_DETAILS}
            entrance="none"
            style={looks.narrow}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  wide: {
    width: '100%',
    maxWidth: 680,
  },
  narrow: {
    width: '100%',
    maxWidth: 300,
  },
})
