import { MultiSelect } from 'touchmade/multi-select'

import copy from './words.json'

export function MultiSelectCardPicture() {
  return (
    <MultiSelect
      defaultValue={copy.toppingsChosen}
      entrance="none"
      label={copy.toppingsLabel}
      options={copy.toppings}
    />
  )
}
