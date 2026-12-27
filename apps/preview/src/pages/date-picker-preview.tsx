import { DatePicker } from 'base-native/date-picker'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/date-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const VISIT = new Date(2027, 2, 9, 14, 30)

export function DatePickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase api={copy.singleApi} name={copy.singleName} span="half">
          <View style={looks.frame}>
            <DatePicker entrance="none" labels={copy.labels} layout="single" />
          </View>
        </SampleCase>

        <SampleCase api={copy.timeApi} name={copy.timeName} span="half">
          <View style={looks.frame}>
            <DatePicker entrance="none" labels={copy.labels} mode="time" />
          </View>
        </SampleCase>

        <SampleCase api={copy.dateTimeApi} name={copy.dateTimeName} span="half">
          <View style={looks.frame}>
            <DatePicker
              defaultValue={VISIT}
              entrance="none"
              labels={copy.labels}
              mode="date-time"
            />
          </View>
        </SampleCase>

        <SampleCase api={copy.rangeApi} name={copy.rangeName} span="half">
          <View style={looks.frame}>
            <DatePicker entrance="none" labels={copy.labels} layout="range" />
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
