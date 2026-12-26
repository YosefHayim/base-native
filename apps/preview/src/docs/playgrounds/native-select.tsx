import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from 'base-native/native-select'

import copy from '@/copy/native-select.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const sizeNames = copy.showcaseSizes.map(function readName(size) {
  return size.name
})
const [small = '', medium = '', large = ''] = sizeNames

export const nativeSelectPlayground = createPlayground({
  control: NativeSelect,
  apiRows: copy.api,
  importsByPath: {
    'base-native/native-select': {
      NativeSelect,
      NativeSelectOptGroup,
      NativeSelectOption,
    },
  },
  start: (
    <NativeSelect value={medium} onValueChange={changesSetting('value')}>
      <NativeSelectOptGroup label={copy.showcaseSize}>
        <NativeSelectOption value={small}>{small}</NativeSelectOption>
        <NativeSelectOption value={medium}>{medium}</NativeSelectOption>
        <NativeSelectOption value={large}>{large}</NativeSelectOption>
      </NativeSelectOptGroup>
    </NativeSelect>
  ),
  leavesOut: ['value', 'defaultValue'],
})
