import { StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'

import copy from '@/copy/design-editor.json'
import { ComponentWall } from '@/home/component-wall'

import type { DesignSettings } from './settings'
import { SettingsScope } from './settings-scope'

// Many components side by side, in the chosen settings.
export function SettingsWall({ settings }: { settings: DesignSettings }) {
  return (
    <SettingsScope settings={settings}>
      <Wall key={`${settings.entrance} ${settings.speed}`} />
    </SettingsScope>
  )
}

function Wall() {
  const styles = useStyles(createStyles)

  return (
    <View aria-label={copy.wall} role="region" style={styles.frame}>
      <ComponentWall />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
