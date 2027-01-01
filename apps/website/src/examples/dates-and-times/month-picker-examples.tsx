import { StyleSheet, View } from 'react-native'
import { MonthPicker } from 'touchmade/month-picker'

import copy from '@/copy/month-picker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const march = new Date(2027, 2, 1)
const year = new Date(2027, 0, 1)
const openSpan = { from: march, to: null }
const reportSpan = { from: new Date(2026, 9, 1), to: new Date(2027, 2, 31) }

export function MonthPickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.monthApi} name={copy.monthName} span="half">
          <MonthPicker defaultValue={march} />
        </ExampleCase>

        <ExampleCase api={copy.yearApi} name={copy.yearName} span="half">
          <MonthPicker defaultValue={year} mode="year" />
        </ExampleCase>

        <ExampleCase api={copy.mostApi} name={copy.mostName} span="half">
          <MonthPicker defaultValue={openSpan} mode="range" mostMonths={6} />
        </ExampleCase>

        <ExampleCase api={copy.fieldApi} name={copy.fieldName} span="half">
          <View style={styles.fields}>
            <MonthPicker
              defaultMonth={march}
              label={copy.fieldMonth}
              layout="field"
            />
            <MonthPicker
              defaultValue={reportSpan}
              label={copy.fieldSpan}
              layout="field"
              mode="range"
            />
            <MonthPicker
              defaultValue={year}
              label={copy.fieldYear}
              layout="field"
              mode="year"
            />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  fields: {
    width: '100%',
    maxWidth: 300,
    gap: 20,
  },
})
