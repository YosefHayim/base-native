import { TurningMedal } from 'touchmade/turning-medal'

import copy from '@/copy/turning-medal.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const turningMedalPlayground = createPlayground({
  control: TurningMedal,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/turning-medal': { TurningMedal },
  },
  start: (
    <TurningMedal
      date={copy.showcase.date}
      icon="trophy"
      label={copy.showcase.heading}
      metal={copy.gold}
      record={copy.showcase.record}
      side="front"
      onSideChange={changesSetting('side')}
    />
  ),
  leavesOut: ['defaultSide'],
  kinds: {
    metal: { type: 'choice', choices: [copy.gold, copy.silver, copy.bronze] },
  },
  dataTypes: { side: "'front' | 'back'" },
})
