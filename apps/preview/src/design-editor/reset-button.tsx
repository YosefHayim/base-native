import { Button } from 'base-native/button'

import copy from '@/copy/design-editor.json'

import type { SettingsControl } from './setting-choice'
import { defaultSettings, isDefaultDesign } from './settings'

export function ResetButton({ settings, onSettingsChange }: SettingsControl) {
  function handlePress() {
    onSettingsChange(defaultSettings)
  }

  return (
    <Button
      entrance="none"
      disabled={isDefaultDesign(settings)}
      label={copy.reset}
      size="sm"
      variant="outline"
      onPress={handlePress}
    />
  )
}
