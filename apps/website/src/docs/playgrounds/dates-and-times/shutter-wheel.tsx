import { ShutterWheel } from 'touchmade/shutter-wheel'

import copy from '@/copy/shutter-wheel.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const shutterWheelPlayground = createPlayground({
  control: ShutterWheel,
  apiRows: copy.api,
  importsByPath: { 'touchmade/shutter-wheel': { ShutterWheel } },
  start: (
    <ShutterWheel
      label={copy.showcase.label}
      max={90}
      min={5}
      onRunningChange={changesSetting('running')}
      onValueChange={changesSetting('value')}
      progress={0.3}
      running={false}
      step={5}
      unit={copy.showcase.unit}
      value={25}
    />
  ),
  leavesOut: ['defaultValue', 'defaultRunning'],
})
