import { StepTray } from 'touchmade/step-tray'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const stageWidth = { width: 320, maxWidth: '100%' } as const

export const stepTrayPlayground = createPlayground({
  control: StepTray,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/step-tray': { StepTray },
  },
  start: (
    <StepTray
      layout="page"
      step="pause"
      steps={copy.flowSteps}
      style={stageWidth}
      onStepChange={changesSetting('step')}
    />
  ),
  // These belong to the tray over the app. The examples below open one.
  leavesOut: ['open', 'defaultOpen', 'defaultStep', 'bottomInset', 'layout'],
  dataTypes: { steps: 'StepTrayStep[]' },
})
