import { Button } from 'touchmade/button'
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from 'touchmade/popover'

import copy from '@/copy/popover.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

const openPopover = changesSettingTo('open', true, 'handleOpenPress')

export const popoverPlayground = createPlayground({
  control: Popover,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/popover': {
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
