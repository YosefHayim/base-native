import { Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from 'touchmade/design'
import { prepareStyles, useDesign, useStyles } from 'touchmade/design-provider'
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
  const styles = useStyles(createStyles)

  function showSetting(setting: Setting) {
    function handleChange(nextValue: unknown) {
      onChange(setting.id, nextValue)
    }

    return (
      <View key={setting.id} style={layout == 'above' && styles.cell}>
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
        styles.panel,
        layout == 'beside' && styles.panelBeside,
        layout == 'above' && styles.panelAbove,
        layout == 'below' && styles.panelBelow,
      ]}
    >
      <View style={styles.header}>
        <Text aria-level={3} role="heading" style={styles.title}>
          {en.playgroundSettings}
        </Text>
        <ResetButton onPress={onReset} />
      </View>

      <View
        style={[styles.settings, layout == 'above' && styles.settingsInRows]}
      >
        {settings.map(showSetting)}
      </View>
    </View>
  )
}

function ResetButton({ onPress }: ResetButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Pressable
      accessibilityRole="button"
      style={styles.resetButton}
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
      <Text style={styles.resetLabel}>{en.playgroundReset}</Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
