import { GradientPicker } from 'touchmade/gradient-picker'

import copy from '@/copy/gradient-picker.json'

import { createPlayground } from '../playground-section/playground'

export const gradientPickerPlayground = createPlayground({
  control: GradientPicker,
  apiRows: copy.api,
  importsByPath: { 'touchmade/gradient-picker': { GradientPicker } },
  start: (
    <GradientPicker
      copy={{
        addStop: copy.addStop,
        colors: copy.showcaseColors,
        linear: copy.linear,
        radial: copy.radial,
        removeStop: copy.removeStop,
        stopCountLabel: copy.stopCountLabel,
        stopsHeading: copy.stopsHeading,
      }}
      defaultKind="linear"
    />
  ),
})
