import { Badge } from 'touchmade/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'touchmade/dropdown-menu'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

export const dropdownMenuPlayground = createPlayground({
  control: DropdownMenu,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/badge': { Badge },
    'touchmade/dropdown-menu': {
      DropdownMenu,
      DropdownMenuContent,
      DropdownMenuItem,
      DropdownMenuLabel,
      DropdownMenuSeparator,
      DropdownMenuTrigger,
    },
  },
  start: (
    <DropdownMenu open={false} onOpenChange={changesSetting('open')}>
      <DropdownMenuTrigger>
        <Badge variant="outline">{copy.accountName}</Badge>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>{copy.accountLabel}</DropdownMenuLabel>
        <DropdownMenuItem>{copy.profile}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">{copy.logOut}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  leavesOut: ['defaultOpen'],
})
