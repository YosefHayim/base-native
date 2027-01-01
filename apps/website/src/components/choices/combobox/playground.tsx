import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from 'touchmade/combobox'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

const fieldWidth = { width: 280, maxWidth: '100%' } as const

export const comboboxPlayground = createPlayground({
  control: Combobox,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/combobox': {
      Combobox,
      ComboboxContent,
      ComboboxEmpty,
      ComboboxInput,
      ComboboxItem,
      ComboboxList,
    },
  },
  start: (
    <Combobox style={fieldWidth}>
      <ComboboxInput placeholder={copy.showcaseHint} />
      <ComboboxContent>
        <ComboboxEmpty>{copy.showcaseEmpty}</ComboboxEmpty>
        <ComboboxList>
          <ComboboxItem value="maya">{copy.showcasePeople[0]}</ComboboxItem>
          <ComboboxItem value="jonas">{copy.showcasePeople[1]}</ComboboxItem>
          <ComboboxItem value="priya">{copy.showcasePeople[2]}</ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
  alsoTries: [
    'ComboboxInput placeholder',
    'ComboboxInput showClear',
    'ComboboxInput showTrigger',
  ],
})
