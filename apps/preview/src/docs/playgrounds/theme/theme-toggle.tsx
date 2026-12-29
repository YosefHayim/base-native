import copy from '@/copy/theme-toggle.json'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import { PageThemeToggle } from '@/docs/theme/page-theme-toggle'

export const themeTogglePlayground = createPlayground({
  control: PageThemeToggle,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/theme-toggle': { ThemeToggle: PageThemeToggle },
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
