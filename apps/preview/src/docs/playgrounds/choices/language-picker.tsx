import { DirectionProvider } from 'touchmade/direction'
import { LanguagePicker } from 'touchmade/language-picker'

import copy from '@/copy/language-picker.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const languages = ['en', 'ar', 'de', 'es', 'he', 'ja']

export const languagePickerPlayground = createPlayground({
  control: LanguagePicker,
  apiRows: copy.api,
  otherKitParts: [DirectionProvider],
  importsByPath: { 'touchmade/language-picker': { LanguagePicker } },
  start: (
    <LanguagePicker
      disabled={false}
      languages={languages}
      layout="screen"
      onValueChange={changesSetting('value')}
      phoneLanguage="es-MX"
      showSearch
      value="he"
    />
  ),
  isScreen: true,
  leavesOut: ['languages', 'defaultValue', 'layout', 'insets', 'labels'],
})
