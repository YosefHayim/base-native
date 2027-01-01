import { PunchCard } from 'touchmade/punch-card'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const cardWidth = { width: 320, maxWidth: '100%' } as const

export const punchCardPlayground = createPlayground({
  control: PunchCard,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/punch-card': { PunchCard },
  },
  start: (
    <PunchCard
      onValueChange={changesSetting('value')}
      reward={copy.showcaseReward}
      style={cardWidth}
      title={copy.showcaseCard}
      total={10}
      value={6}
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: {
    total: { type: 'number', least: 1, most: 24, step: 1 },
    value: { type: 'number', least: 0, most: 24, step: 1 },
  },
})
