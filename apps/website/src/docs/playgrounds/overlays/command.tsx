import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from 'touchmade/command'

import copy from '@/copy/command.json'

import { createPlayground } from '@/docs/playground-section/playground'

const paletteWidth = { width: 300, maxWidth: '100%' } as const

export const commandPlayground = createPlayground({
  control: Command,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/command': {
      Command,
      CommandEmpty,
      CommandGroup,
      CommandInput,
      CommandItem,
      CommandList,
    },
  },
  start: (
    <Command style={paletteWidth}>
      <CommandInput placeholder={copy.showcaseSearch} />
      <CommandList>
        <CommandEmpty>{copy.showcaseEmpty}</CommandEmpty>
        <CommandGroup>
          <CommandItem value={copy.showcaseShakshuka}>
            {copy.showcaseShakshuka}
          </CommandItem>
          <CommandItem value={copy.showcaseNoodles}>
            {copy.showcaseNoodles}
          </CommandItem>
          <CommandItem value={copy.showcaseRisotto}>
            {copy.showcaseRisotto}
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
  alsoTries: ['CommandInput placeholder', 'CommandInput disabled'],
})
