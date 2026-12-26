import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks, useTheme } from 'base-native/theme-provider'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import en from '@/en.json'

import { docsColors } from '../docs-colors'
import { SettingField } from './setting-field'
import type { Setting, SettingValues } from './settings'

type PanelLayout = 'beside' | 'above' | 'below'

interface SettingsPanelProps {
  settings: readonly Setting[]
  shownValues: SettingValues
  layout: PanelLayout
  hasChanges: boolean
  onChange: (settingId: string, nextValue: unknown) => void
  onReset: () => void
}

interface ResetButtonProps {
  onPress: () => void
}

export function SettingsPanel({
  settings,
  shownValues,
  layout,
  hasChanges,
  onChange,
  onReset,
}: SettingsPanelProps) {
  const looks = useLooks(describeLooks)

  function showSetting(setting: Setting) {
    function handleChange(nextValue: unknown) {
      onChange(setting.id, nextValue)
    }

    return (
      <View key={setting.id} style={layout == 'above' && looks.cell}>
        <SettingField
          setting={setting}
          shownValue={shownValues[setting.id]}
          onChange={handleChange}
        />
      </View>
    )
  }

  return (
    <View
      style={[
        looks.panel,
        layout == 'beside' && looks.panelBeside,
        layout == 'above' && looks.panelAbove,
        layout == 'below' && looks.panelBelow,
      ]}
    >
      <View style={looks.header}>
        <Text aria-level={3} role="heading" style={looks.title}>
          {en.playgroundSettings}
        </Text>
        {hasChanges && <ResetButton onPress={onReset} />}
      </View>

      <View style={[looks.settings, layout == 'above' && looks.settingsInRows]}>
        {settings.map(showSetting)}
      </View>
    </View>
  )
}

function ResetButton({ onPress }: ResetButtonProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()

  return (
    <Pressable
      accessibilityRole="button"
      style={looks.resetButton}
      onPress={onPress}
    >
      <Svg fill="none" height={14} viewBox="0 0 16 16" width={14}>
        <Path
          d="M2.5 3v3.5H6M2.9 6.3A5.5 5.5 0 1 1 2.6 9"
          stroke={theme.mutedForeground}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
      </Svg>
      <Text style={looks.resetLabel}>{en.playgroundReset}</Text>
    </Pressable>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    panel: {
      gap: 14,
      padding: 20,
      borderColor: docsColors.hairline,
    },
    panelBeside: {
      width: 273,
      borderStartWidth: 1,
    },
    panelAbove: {
      borderBottomWidth: 1,
    },
    panelBelow: {
      borderTopWidth: 1,
    },
    // As tall as the reset button, so the settings stay put when it appears.
    header: {
      height: 28,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      color: theme.foreground,
      fontSize: 15,
      fontWeight: '600',
    },
    resetButton: {
      height: 28,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginEnd: -8,
      paddingHorizontal: 8,
      borderRadius: theme.radiusMedium,
    },
    resetLabel: {
      color: theme.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
    },
    settings: {
      gap: 16,
    },
    settingsInRows: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    // Three cells and their gaps fill the row.
    cell: {
      width: 228,
    },
  })

  return looks
}

prepareLooks(describeLooks)
