import { StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'

import copy from '@/copy/design-editor.json'

import { ResetButton } from './reset-button'
import {
  SettingChoice,
  type SettingsControl,
  settingTitles,
} from './setting-choice'

export function SettingsPanel({ settings, onSettingsChange }: SettingsControl) {
  const styles = useStyles(createStyles)

  return (
    <View aria-label={copy.settings} role="group" style={styles.panel}>
      {settingTitles.map(function showSetting({ name, title }) {
        return (
          <View key={name} style={styles.setting}>
            <Text style={styles.title}>{title}</Text>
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
