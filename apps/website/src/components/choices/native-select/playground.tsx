import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from 'touchmade/native-select'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const sizeNames = copy.showcaseSizes.map(function readName(size) {
  return size.name
})
const [small = '', medium = '', large = ''] = sizeNames

export const nativeSelectPlayground = createPlayground({
  control: NativeSelect,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/native-select': {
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
