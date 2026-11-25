import {
  ColorPicker,
  ColorPickerAlphaSlider,
  ColorPickerField,
  ColorPickerFormats,
  ColorPickerHueSlider,
  ColorPickerReadout,
} from 'base-native/color-picker'
import copy from '@/copy/color-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const formatLabels = {
  hex: copy.hexFormat,
  rgb: copy.rgbFormat,
  hsl: copy.hslFormat,
}

export function ColorPickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase api={copy.fieldApi} name={copy.fieldName} span="half">
          <ColorPicker
            entrance="none"
            startingName={copy.fieldSwatch.name}
            swatches={[copy.fieldSwatch]}
          >
            <ColorPickerField />
            <ColorPickerHueSlider label={copy.hueLabel} />
            <ColorPickerAlphaSlider label={copy.alphaLabel} />
            <ColorPickerFormats labels={formatLabels} />
            <ColorPickerReadout label={copy.colorLabel} />
          </ColorPicker>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
