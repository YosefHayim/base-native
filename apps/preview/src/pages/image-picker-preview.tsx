import { ImagePicker } from 'base-native/image-picker'
import copy from '@/copy/image-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ImagePickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.pickerNote} title={copy.pickerTitle}>
        <SampleCase api={copy.pickerApi} name={copy.pickerName} span="full">
          <ImagePicker entrance="none" labels={copy.labels} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
