import { MultiSelect } from 'touchmade/multi-select'

import copy from '@/copy/multi-select.json'

export function MultiSelectSample() {
  return (
    <MultiSelect
      defaultValue={copy.toppingsChosen}
      entrance="none"
      label={copy.toppingsLabel}
      options={copy.toppings}
    />
  )
}
