import { Select, SelectTrigger, SelectValue } from 'touchmade/select'

import copy from '@/copy/select.json'

export function SelectCardPicture() {
  return (
    <Select entrance="none">
      <SelectTrigger label={copy.fruitLabel}>
        <SelectValue placeholder={copy.placeholder} />
      </SelectTrigger>
    </Select>
  )
}
