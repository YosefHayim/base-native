import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/design-editor.json'

import { ResetButton } from './reset-button'
import {
  SettingChoice,
  type SettingsControl,
  settingTitles,
} from './setting-choice'

export function SettingsPanel({ settings, onSettingsChange }: SettingsControl) {
  const looks = useLooks(describeLooks)

  return (
    <View aria-label={copy.settings} role="group" style={looks.panel}>
      {settingTitles.map(function showSetting({ name, title }) {
        return (
          <View key={name} style={looks.setting}>
            <Text style={looks.title}>{title}</Text>
            <SettingChoice
              isShort={false}
              settingName={name}
              settings={settings}
              onSettingsChange={onSettingsChange}
            />
          </View>
        )
      })}

      <ResetButton settings={settings} onSettingsChange={onSettingsChange} />
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    panel: {
      gap: 28,
    },
    setting: {
      gap: 12,
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)
