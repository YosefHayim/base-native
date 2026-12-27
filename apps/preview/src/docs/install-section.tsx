import { theme } from 'base-native/theme'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import en from '../en.json'
import { CodeBox } from './code-box'
import {
  type PackageManager,
  packageManagers,
  writeInstallCommand,
} from './install-command'

// Something a control can't do alone, so the app has to add it.
export interface InstallStep {
  title: string
  note: string
  npmCommand: string
  sample: string
}

interface InstallSectionProps {
  npmCommand: string
  manualImport: string
  installStep?: InstallStep | undefined
}

interface PackageManagerTabProps {
  packageManager: PackageManager
  isChosen: boolean
  onChoose: (packageManager: PackageManager) => void
}

export function InstallSection({
  npmCommand,
  manualImport,
  installStep,
}: InstallSectionProps) {
  const [chosenManager, setChosenManager] = useState<PackageManager>('npm')
  const command = writeInstallCommand(npmCommand, chosenManager)

  function showTab(packageManager: PackageManager) {
    return (
      <PackageManagerTab
        key={packageManager}
        isChosen={packageManager == chosenManager}
        packageManager={packageManager}
        onChoose={setChosenManager}
      />
    )
  }

  return (
    <View style={looks.section}>
      <View accessibilityRole="tablist" style={looks.tabs}>
        {packageManagers.map(showTab)}
      </View>

      <CodeBox sample={command} />

      <Text style={looks.note}>{en.referenceManual}</Text>

      <CodeBox sample={manualImport} />

      {installStep != null && (
        <View style={looks.step}>
          <Text aria-level={3} role="heading" style={looks.stepTitle}>
            {installStep.title}
          </Text>
          <Text style={looks.stepNote} testID="install-note">
            {installStep.note}
          </Text>

          <CodeBox
            sample={writeInstallCommand(installStep.npmCommand, chosenManager)}
          />
          <CodeBox sample={installStep.sample} />
        </View>
      )}
    </View>
  )
}

function PackageManagerTab({
  packageManager,
  isChosen,
  onChoose,
}: PackageManagerTabProps) {
  function handlePress() {
    onChoose(packageManager)
  }

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isChosen }}
      aria-selected={isChosen}
      style={looks.pressArea}
      onPress={handlePress}
    >
      <View style={[looks.tab, isChosen && looks.chosenTab]}>
        <Text style={[looks.tabLabel, isChosen && looks.chosenTabLabel]}>
          {packageManager}
        </Text>
      </View>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  section: {
    gap: 12,
  },
  tabs: {
    flexDirection: 'row',
    gap: 4,
    marginVertical: -8,
  },
  pressArea: {
    minWidth: 44,
    height: 44,
    justifyContent: 'center',
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radiusMedium,
  },
  chosenTab: {
    backgroundColor: theme.secondary,
  },
  tabLabel: {
    color: theme.mutedForeground,
    fontSize: 13,
    fontWeight: '500',
  },
  chosenTabLabel: {
    color: theme.foreground,
  },
  note: {
    marginTop: 8,
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  step: {
    gap: 12,
    marginTop: 20,
  },
  stepTitle: {
    color: theme.foreground,
    fontSize: 16,
    fontWeight: '600',
  },
  stepNote: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    lineHeight: 21,
  },
})
