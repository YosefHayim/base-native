import { CardHeader } from 'base-native/card-header'

import copy from '@/copy/card-header.json'

import { createPlayground } from '../playground-section/playground'

const menuActions = [
  { id: 'share', label: copy.share },
  { id: 'duplicate', label: copy.duplicate },
  { id: 'archive', label: copy.archive },
]

export const cardHeaderPlayground = createPlayground({
  control: CardHeader,
  apiRows: copy.api,
  importsByPath: { 'base-native/card-header': { CardHeader } },
  start: (
    <CardHeader
      badgeLabel={copy.badge}
      menuActions={menuActions}
      overflowLabel={copy.overflow}
      picture={null}
      primaryLabel={copy.primary}
      secondaryLabel={copy.secondary}
      description={copy.supporting}
      title={copy.cardTitle}
    />
  ),
  isWide: true,
})
