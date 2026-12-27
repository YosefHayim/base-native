import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks } from 'base-native/theme-provider'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/theme-editor.json'
import { ComponentWall } from '@/home/component-wall'

import type { ThemeSettings } from './settings'
import { SettingsScope } from './settings-scope'

// The wall of the front page, in the chosen settings.
export function ThemedWall({ settings }: { settings: ThemeSettings }) {
  return (
    <SettingsScope settings={settings}>
      <Wall key={`${settings.entrance} ${settings.speed}`} />
    </SettingsScope>
  )
}

function Wall() {
  const looks = useLooks(describeLooks)

  return (
    <View aria-label={copy.wall} role="region" style={looks.frame}>
      <ComponentWall />
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      borderCurve: 'continuous',
      backgroundColor: theme.sidebar,
    },
  })

  return looks
}

prepareLooks(describeLooks)
