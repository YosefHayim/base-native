import { Select, SelectTrigger, SelectValue } from 'base-native/select'

import copy from '@/copy/select.json'

export function SelectSample() {
  return (
    <Select entrance="none">
      <SelectTrigger>
        <SelectValue placeholder={copy.placeholder} />
      </SelectTrigger>
    </Select>
  )
}
