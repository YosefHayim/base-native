import { DatePicker } from 'base-native/date-picker'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/date-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const DATE_PICKER_SAMPLES = [
  { api: copy.singleApi, layout: 'single' as const, name: copy.singleName },
  { api: copy.rangeApi, layout: 'range' as const, name: copy.rangeName },
]

type DatePickerSample = (typeof DATE_PICKER_SAMPLES)[number]

function showDatePickerSample(sample: DatePickerSample) {
  return (
    <SampleCase
      key={sample.layout}
      api={sample.api}
      name={sample.name}
      span="half"
    >
      <View style={looks.frame}>
        <DatePicker
          entrance="none"
          labels={copy.labels}
          layout={sample.layout}
        />
      </View>
    </SampleCase>
  )
}

export function DatePickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {DATE_PICKER_SAMPLES.map(showDatePickerSample)}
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
