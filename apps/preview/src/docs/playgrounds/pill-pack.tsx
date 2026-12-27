import { PillPack } from 'base-native/pill-pack'

import copy from '@/copy/pill-pack.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const packWidth = { width: 260, maxWidth: '100%' } as const

export const pillPackPlayground = createPlayground({
  control: PillPack,
  apiRows: copy.api,
  importsByPath: {
    'base-native/pill-pack': { PillPack },
  },
  start: (
    <PillPack
      columns={4}
      doses={[
        { id: 'mon', label: 'Mon', state: 'missed', shape: 'capsule' },
        { id: 'tue', label: 'Tue', state: 'missed', shape: 'round' },
        { id: 'wed', label: 'Wed', state: 'due', shape: 'pair' },
        {
          id: 'thu',
          label: 'Thu',
          state: 'waiting',
          shape: 'capsule',
          color: '#b8452f',
        },
      ]}
      label={copy.sampleLabel}
      onValueChange={changesSetting('value')}
      style={packWidth}
      undoSeconds={8}
      value={['mon']}
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: {
    columns: { type: 'number', least: 2, most: 7, step: 1 },
    undoSeconds: { type: 'number', least: 0, most: 20, step: 1 },
  },
  dataTypes: { doses: 'PillDose[]' },
})
