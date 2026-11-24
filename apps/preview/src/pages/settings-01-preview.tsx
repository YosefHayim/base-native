import { SettingsScreen } from 'base-native/settings-01'

import copy from '@/copy/settings-01.json'

export function SettingsPreview() {
  return <SettingsScreen copy={copy} page="profile" />
}
