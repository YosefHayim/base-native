import { StyleSheet, View } from 'react-native'
import { DatePicker } from 'touchmade/date-picker'

import copy from '@/copy/date-picker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const VISIT = new Date(2027, 2, 9, 14, 30)

export function DatePickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.singleApi} name={copy.singleName} span="half">
          <View style={looks.frame}>
            <DatePicker entrance="none" labels={copy.labels} layout="single" />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.timeApi} name={copy.timeName} span="half">
          <View style={looks.frame}>
            <DatePicker entrance="none" labels={copy.labels} mode="time" />
          </View>
        </ExampleCase>

        <ExampleCase
          api={copy.dateTimeApi}
          name={copy.dateTimeName}
          span="half"
        >
          <View style={looks.frame}>
            <DatePicker
              defaultValue={VISIT}
              entrance="none"
              labels={copy.labels}
              mode="date-time"
            />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.rangeApi} name={copy.rangeName} span="half">
          <View style={looks.frame}>
            <DatePicker entrance="none" labels={copy.labels} layout="range" />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
