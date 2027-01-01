import { Button } from 'touchmade/button'

import copy from '@/copy/design-editor.json'

import {
  type DesignSettings,
  defaultSettings,
  isDefaultDesign,
} from './settings'

interface ResetButtonProps {
  settings: DesignSettings
  onSettingsChange: (settings: DesignSettings) => void
}

export function ResetButton({ settings, onSettingsChange }: ResetButtonProps) {
  function handlePress() {
    onSettingsChange(defaultSettings)
  }

  return (
    <Button
      entrance="none"
      disabled={isDefaultDesign(settings)}
      label={copy.reset}
      size="sm"
      variant="ghost"
      onPress={handlePress}
    />
  )
}
