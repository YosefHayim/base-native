import { ApprovalCard } from 'base-native/approval-card'

import copy from '@/copy/approval-card.json'

import { createPlayground } from '../playground-section/playground'

export const approvalCardPlayground = createPlayground({
  control: ApprovalCard,
  apiRows: copy.api,
  importsByPath: {
    'base-native/approval-card': { ApprovalCard },
  },
  start: <ApprovalCard />,
})
