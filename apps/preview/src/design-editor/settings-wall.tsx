import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/design-editor.json'
import { ComponentWall } from '@/home/component-wall'

import type { DesignSettings } from './settings'
import { SettingsScope } from './settings-scope'

// The wall of the front page, in the chosen settings.
export function SettingsWall({ settings }: { settings: DesignSettings }) {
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: 20,
      borderCurve: 'continuous',
      backgroundColor: design.sidebar,
    },
  })

  return looks
}

prepareLooks(describeLooks)
