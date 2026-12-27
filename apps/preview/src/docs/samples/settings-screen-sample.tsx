import { SettingsExample, useExampleSettings } from '../settings-example'
import { ScreenSample } from './screen-sample'

export function SettingsScreenSample() {
  const settings = useExampleSettings()

  return (
    <ScreenSample>
      <SettingsExample settings={settings} />
    </ScreenSample>
  )
}
