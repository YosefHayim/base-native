import { SettingsExample, useExampleSettings } from '../settings-example'
import { ScreenCardPicture } from './screen-card-picture'

export function SettingsScreenCardPicture() {
  const settings = useExampleSettings()

  return (
    <ScreenCardPicture>
      <SettingsExample settings={settings} />
    </ScreenCardPicture>
  )
}
