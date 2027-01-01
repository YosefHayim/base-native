import { DirectionProvider } from 'touchmade/direction'
import { LanguagePicker } from 'touchmade/language-picker'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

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
  leavesOut: ['languages', 'defaultValue', 'layout', 'insets', 'words'],
})
