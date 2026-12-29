import { Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from 'touchmade/design'
import { prepareLooks, useDesign, useLooks } from 'touchmade/design-provider'
import { docsColors } from '@/docs/theme/docs-colors'
import en from '@/en.json'
import { SettingField } from './setting-field'
import type { Setting, SettingValues } from './settings'

type PanelLayout = 'beside' | 'above' | 'below'

interface SettingsPanelProps {
  settings: readonly Setting[]
  shownValues: SettingValues
  layout: PanelLayout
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
        <ResetButton onPress={onReset} />
      </View>

      <View style={[looks.settings, layout == 'above' && looks.settingsInRows]}>
        {settings.map(showSetting)}
      </View>
    </View>
  )
}

function ResetButton({ onPress }: ResetButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <Pressable
      accessibilityRole="button"
      style={looks.resetButton}
      onPress={onPress}
    >
      <Svg fill="none" height={14} viewBox="0 0 16 16" width={14}>
        <Path
          d="M2.5 3v3.5H6M2.9 6.3A5.5 5.5 0 1 1 2.6 9"
          stroke={design.mutedForeground}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
      </Svg>
      <Text style={looks.resetLabel}>{en.playgroundReset}</Text>
    </Pressable>
  )
}

function describeLooks(design: Design) {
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
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
    },
    resetButton: {
      height: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginEnd: -8,
      marginVertical: -8,
      paddingHorizontal: 8,
      borderRadius: design.radiusMedium,
    },
    resetLabel: {
      color: design.mutedForeground,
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
