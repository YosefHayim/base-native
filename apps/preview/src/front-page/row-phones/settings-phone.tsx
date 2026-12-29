import {
  SettingsExample,
  useExampleSettings,
} from '@/docs/example-apps/settings-example'

import { RowPhone } from './row-phone'

export function SettingsPhone() {
  const settings = useExampleSettings()

  return (
    <RowPhone device="iphone">
      <SettingsExample settings={settings} />
    </RowPhone>
  )
}
