import { StyleSheet } from 'react-native'
import { Badge } from 'touchmade/badge'
import { type Detail, DetailList } from 'touchmade/detail-list'

import copy from '@/copy/detail-list.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const PAYMENT_DETAILS: readonly Detail[] = [
  {
    label: copy.statusLabel,
    value: copy.statusValue,
    content: <Badge entrance="none">{copy.statusValue}</Badge>,
  },
  { label: copy.dateLabel, value: copy.dateValue },
  { label: copy.noteLabel, value: null },
]

export function DetailListExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.wideNote} title={copy.wideTitle}>
        <ExampleCase api={copy.wideApi} name={copy.wideName} span="full">
          <DetailList
            details={copy.contactDetails}
            entrance="none"
            style={styles.wide}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.valuesNote} title={copy.valuesTitle}>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <DetailList
            columns="one"
            details={copy.bankDetails}
            entrance="none"
            style={styles.narrow}
          />
        </ExampleCase>

        <ExampleCase api={copy.contentApi} name={copy.contentName} span="half">
          <DetailList
            columns="one"
            details={PAYMENT_DETAILS}
            entrance="none"
            style={styles.narrow}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  wide: {
    width: '100%',
    maxWidth: 680,
  },
  narrow: {
    width: '100%',
    maxWidth: 300,
  },
})
