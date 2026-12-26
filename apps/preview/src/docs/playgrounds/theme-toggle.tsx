import copy from '@/copy/theme-toggle.json'

import { PageThemeToggle } from '../page-theme-toggle'
import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const themeTogglePlayground = createPlayground({
  control: PageThemeToggle,
  apiRows: copy.api,
  importsByPath: {
    'base-native/theme-toggle': { ThemeToggle: PageThemeToggle },
  },
  start: (
    <PageThemeToggle
      colorMode="light"
      duration={800}
      label={copy.themeLabel}
      spread="circle"
      onColorModeChange={changesSetting('colorMode')}
    />
  ),
  kinds: { duration: { type: 'number', least: 300, most: 2000, step: 100 } },
  dataTypes: { colorMode: 'ThemeMode' },
  leavesOut: ['colorMode'],
})
