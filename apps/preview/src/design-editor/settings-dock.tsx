import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'

import copy from '@/copy/design-editor.json'
import { docsColors } from '@/docs/theme/docs-colors'

import { ResetButton } from './reset-button'
import {
  SettingChoice,
  type SettingName,
  type SettingsControl,
  settingTitles,
} from './setting-choice'
import { TextTabs } from './text-tabs'

// On a narrow screen one setting is open at a time, so most of the screen is
// left for the controls.
export function SettingsDock({ settings, onSettingsChange }: SettingsControl) {
  const looks = useLooks(describeLooks)
  const [openSetting, setOpenSetting] = useState<SettingName>('brand')

  return (
    <View aria-label={copy.settings} role="group" style={looks.dock}>
      <View style={looks.top}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={looks.tabs}
        >
          <TextTabs
            chosenName={openSetting}
            tabs={settingTitles}
            onChoose={setOpenSetting}
          />
        </ScrollView>
        <ResetButton settings={settings} onSettingsChange={onSettingsChange} />
      </View>

      <View style={looks.choice}>
        <SettingChoice
          isShort={true}
          settingName={openSetting}
          settings={settings}
          onSettingsChange={onSettingsChange}
        />
      </View>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    dock: {
      gap: 8,
      paddingHorizontal: 12,
      paddingTop: 8,
      paddingBottom: 12,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.background,
      boxShadow: docsColors.sheetShadow,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    tabs: {
      flex: 1,
    },
    choice: {
      minHeight: 68,
      justifyContent: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
