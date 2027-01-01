import { GradientPicker } from 'touchmade/gradient-picker'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

export const gradientPickerPlayground = createPlayground({
  control: GradientPicker,
  apiRows: copy.api,
  importsByPath: { 'touchmade/gradient-picker': { GradientPicker } },
  leavesOut: ['value', 'defaultValue'],
  dataTypes: { value: 'Gradient' },
  kinds: { ratio: { type: 'number', least: 1, most: 2.4, step: 0.1 } },
  start: (
    <GradientPicker
      colors={copy.colors}
      onValueChange={changesSetting('value')}
      ratio={1.6}
      value={{ shape: 'straight', ...copy.evening }}
    />
  ),
})
