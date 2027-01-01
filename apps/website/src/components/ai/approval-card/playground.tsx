import { ApprovalCard } from 'touchmade/approval-card'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const cardWidth = { width: 300, maxWidth: '100%' } as const

export const approvalCardPlayground = createPlayground({
  control: ApprovalCard,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/approval-card': { ApprovalCard },
  },
  start: (
    <ApprovalCard
      changes={copy.showcaseChanges}
      description={copy.showcaseReason}
      risk="medium"
      style={cardWidth}
      title={copy.showcaseTitle}
      value="waiting"
      onValueChange={changesSetting('value')}
    />
  ),
  dataTypes: { value: 'ApprovalValue' },
  leavesOut: ['defaultValue'],
})
