import { Button } from 'base-native/button'
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from 'base-native/popover'

import copy from '@/copy/popover.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const openPopover = changesSettingTo('open', true, 'handleOpenPress')

export const popoverPlayground = createPlayground({
  control: Popover,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/popover': {
      Popover,
      PopoverAnchor,
      PopoverContent,
      PopoverDescription,
      PopoverHeader,
      PopoverTitle,
    },
  },
  start: (
    <Popover open={false} onOpenChange={changesSetting('open')}>
      <PopoverAnchor>
        <Button label={copy.trigger} variant="outline" onPress={openPopover} />
      </PopoverAnchor>
      <PopoverContent side="bottom" align="center">
        <PopoverHeader>
          <PopoverTitle>{copy.popoverTitle}</PopoverTitle>
          <PopoverDescription>{copy.popoverDescription}</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  ),
  leavesOut: ['defaultOpen'],
  alsoTries: ['PopoverContent side', 'PopoverContent align'],
})
