import { CreditCard } from 'touchmade/credit-card'
import { FrozenCard } from 'touchmade/frozen-card'

import copy from '@/copy/frozen-card.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const frozenCardPlayground = createPlayground({
  control: FrozenCard,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/credit-card': { CreditCard },
    'touchmade/frozen-card': { FrozenCard },
  },
  start: (
    <FrozenCard
      frozen
      label={copy.showcase.label}
      onFrozenChange={changesSetting('frozen')}
    >
      <CreditCard
        company={copy.showcase.company}
        expiry={copy.showcase.expiry}
        holder={copy.showcase.holder}
        lastDigits={copy.showcase.lastDigits}
      />
    </FrozenCard>
  ),
  leavesOut: ['defaultFrozen', 'cornerRadius'],
})
