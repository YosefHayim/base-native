import { Button } from 'base-native/button'

import copy from '@/copy/theme-editor.json'

import type { SettingsControl } from './setting-choice'
import { defaultSettings, isDefaultTheme } from './settings'

export function ResetButton({ settings, onSettingsChange }: SettingsControl) {
  function handlePress() {
    onSettingsChange(defaultSettings)
  }

  return (
    <Button
      entrance="none"
      disabled={isDefaultTheme(settings)}
      label={copy.reset}
      size="sm"
      variant="outline"
      onPress={handlePress}
    />
  )
}
