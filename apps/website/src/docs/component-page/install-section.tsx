import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { docsColors } from '@/docs/theme/docs-colors'
import en from '@/en.json'
import { CodeBox } from './code-box'
import { CommandLine, PackageManagers } from './command-line'
import { type PackageManager, writeInstallCommand } from './install-command'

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

export function InstallSection({
  npmCommand,
  manualImport,
  installStep,
}: InstallSectionProps) {
  const [chosenManager, setChosenManager] = useState<PackageManager>('npm')

  return (
    <View style={styles.section}>
      <View style={styles.way}>
        <View style={styles.words}>
          <Text aria-level={3} role="heading" style={styles.title}>
            {en.installCopyTitle}
          </Text>
          <Text style={styles.line}>{en.installCopyLine}</Text>
        </View>
        <PackageManagers chosen={chosenManager} onChoose={setChosenManager} />
        <CommandLine command={writeInstallCommand(npmCommand, chosenManager)} />
      </View>

      <View style={[styles.way, styles.nextWay]}>
        <View style={styles.words}>
          <Text aria-level={3} role="heading" style={styles.title}>
            {en.installImportTitle}
          </Text>
          <Text style={styles.line}>{en.installImportLine}</Text>
        </View>
        <CommandLine command={manualImport} />
      </View>

      {installStep != null && (
        <View style={[styles.way, styles.nextWay]}>
          <View style={styles.words}>
            <Text
              aria-level={3}
              role="heading"
              style={styles.title}
              testID="install-title"
            >
              {installStep.title}
            </Text>
            <Text style={styles.line} testID="install-note">
              {installStep.note}
            </Text>
          </View>
          <CommandLine
            command={writeInstallCommand(installStep.npmCommand, chosenManager)}
          />
          <CodeBox sample={installStep.sample} />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    gap: 24,
  },
  way: {
    gap: 12,
  },
  nextWay: {
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  words: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
})
