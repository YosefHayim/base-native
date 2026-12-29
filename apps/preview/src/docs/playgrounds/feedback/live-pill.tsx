import { Button } from 'touchmade/button'
import { Icon } from 'touchmade/icon'
import { LivePill } from 'touchmade/live-pill'

import copy from '@/copy/live-pill.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

const pillPlace = { width: 280, maxWidth: '100%' } as const

export const livePillPlayground = createPlayground({
  control: LivePill,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/icon': { Icon },
    'touchmade/live-pill': { LivePill },
  },
  start: (
    <LivePill
      description={copy.compactDescription}
      layout="compact"
      leading={<Icon color="#ffffff" name="arrow-up" width={18} />}
      open={false}
      progress={0.38}
      style={pillPlace}
      title={copy.compactTitle}
      onOpenChange={changesSetting('open')}
    >
      <Button
        entrance="none"
        label={copy.playgroundAction}
        variant="secondary"
        onPress={changesSettingTo('open', false, 'handleHide')}
      />
    </LivePill>
  ),
  leavesOut: ['defaultOpen'],
  kinds: { progress: { type: 'number', least: 0, most: 1, step: 0.01 } },
})
