import { CardHeader } from 'touchmade/card-header'

import copy from '@/copy/card-header.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const cardHeaderPlayground = createPlayground({
  control: CardHeader,
  apiRows: copy.api,
  importsByPath: { 'touchmade/card-header': { CardHeader } },
  start: (
    <CardHeader
      actions={[
        { id: 'message', label: copy.message, icon: 'chat' },
        { id: 'print', label: copy.print, icon: 'print' },
      ]}
      description={copy.orderNote}
      detail={copy.orderPickup}
      onValueChange={changesSetting('value')}
      states={[
        { id: 'new', label: 'New', nextLabel: 'Start baking' },
        { id: 'baking', label: 'Baking', nextLabel: 'Mark as ready' },
        { id: 'ready', label: 'Ready', nextLabel: 'Hand over' },
        { id: 'collected', label: 'Collected' },
      ]}
      title={copy.orderTitle}
      value="new"
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: {
    value: { type: 'choice', choices: ['new', 'baking', 'ready', 'collected'] },
  },
  dataTypes: { actions: 'CardHeaderAction[]', states: 'CardHeaderState[]' },
  isWide: true,
})
