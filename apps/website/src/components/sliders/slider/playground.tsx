import { Slider } from 'touchmade/slider'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

const looks = {
  track: { width: 280 },
}

export const sliderPlayground = createPlayground({
  control: Slider,
  apiRows: copy.api,
  importsByPath: { 'touchmade/slider': { Slider } },
  start: (
    <Slider
      defaultValue={[40]}
      label={copy.volumeName}
      max={100}
      min={0}
      step={5}
      style={looks.track}
    />
  ),
  kinds: {
    min: { type: 'number', least: 0, most: 40, step: 10 },
    max: { type: 'number', least: 50, most: 200, step: 10 },
    step: { type: 'number', least: 1, most: 20, step: 1 },
  },
})
