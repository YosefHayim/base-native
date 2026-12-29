import { ProfileHeader } from 'touchmade/profile-header'

import copy from '@/copy/profile-header.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const profileHeaderPlayground = createPlayground({
  control: ProfileHeader,
  apiRows: copy.api,
  importsByPath: { 'touchmade/profile-header': { ProfileHeader } },
  start: (
    <ProfileHeader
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
  dataTypes: {
    actions: 'ProfileHeaderAction[]',
    states: 'ProfileHeaderState[]',
  },
  isWide: true,
})
