import { NumberKeypad } from 'base-native/number-keypad'

import copy from '@/copy/number-keypad.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const keypadWidth = { width: 300, maxWidth: '100%' } as const

export const numberKeypadPlayground = createPlayground({
  control: NumberKeypad,
  apiRows: copy.api,
  importsByPath: { 'base-native/number-keypad': { NumberKeypad } },
  start: (
    <NumberKeypad
      value=""
      onValueChange={changesSetting('value')}
      maxLength={6}
      style={keypadWidth}
    />
  ),
  kinds: {
    maxLength: { type: 'number', least: 3, most: 8, step: 1 },
    decimalSign: { type: 'choice', choices: ['.', ','] },
  },
  leavesOut: ['value', 'defaultValue'],
})
