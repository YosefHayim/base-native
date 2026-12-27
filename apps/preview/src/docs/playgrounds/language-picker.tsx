import { LanguagePicker } from 'touchmade/language-picker'

import copy from '@/copy/language-picker.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const languages = ['en', 'ar', 'de', 'es', 'he', 'ja']

export const languagePickerPlayground = createPlayground({
  control: LanguagePicker,
  apiRows: copy.api,
  importsByPath: { 'touchmade/language-picker': { LanguagePicker } },
  start: (
    <LanguagePicker
      disabled={false}
      languages={languages}
      onValueChange={changesSetting('value')}
      phoneLanguage="es-MX"
      showSearch
      value="he"
    />
  ),
  leavesOut: ['languages', 'defaultValue', 'layout', 'insets', 'labels'],
})
