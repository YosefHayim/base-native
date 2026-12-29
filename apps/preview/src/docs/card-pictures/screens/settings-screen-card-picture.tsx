import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import {
  SettingsExample,
  useExampleSettings,
} from '@/docs/example-apps/settings-example'

export function SettingsScreenCardPicture() {
  const settings = useExampleSettings()

  return (
    <ScreenCardPicture>
      <SettingsExample settings={settings} />
    </ScreenCardPicture>
  )
}
