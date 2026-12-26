import { Button } from 'base-native/button'
import { FeatureTour } from 'base-native/feature-tour'

import copy from '@/copy/feature-tour.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const openTour = changesSettingTo('open', true, 'handleStartPress')

const steps = [
  {
    target: { current: null },
    title: copy.showcase.steps.create.title,
    text: copy.showcase.steps.create.text,
  },
  {
    target: { current: null },
    title: copy.showcase.steps.totals.title,
    text: copy.showcase.steps.totals.text,
  },
]

export const featureTourPlayground = createPlayground({
  control: FeatureTour,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/feature-tour': { FeatureTour },
  },
  start: (
    <>
      <Button label={copy.showcase.start} onPress={openTour} />
      <FeatureTour
        open={false}
        steps={steps}
        onOpenChange={changesSetting('open')}
      />
    </>
  ),
  leavesOut: ['defaultOpen', 'step'],
  kinds: { defaultStep: { type: 'number', least: 0, most: 1, step: 1 } },
  dataTypes: { steps: 'FeatureTourStep[]' },
})
