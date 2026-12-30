import { ScrollView, StyleSheet, View } from 'react-native'
import { WebsiteMark } from '@/docs/shell/website-mark'
import { docsColors } from '@/docs/theme/docs-colors'
import en from '@/en.json'
import { statistics } from '@/statistics/statistics'
import { CodeText } from './code-box'
import { CopyCodeButton } from './copy-code-button'
import { type PackageManager, packageManagers } from './install-command'
import { Segments } from './segments'

interface CommandLineProps {
  command: string
  // Without its own edge, inside a sheet that already has one.
  isPlain?: boolean
}

export function CommandLine({ command, isPlain = false }: CommandLineProps) {
  return (
    <View style={[styles.line, isPlain == false && styles.edge]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.command}
      >
        <CodeText sample={command} />
      </ScrollView>
      <CopyCodeButton
        copiedLabel={en.copiedCode}
        label={en.copyCommand}
        sample={command}
        onCopied={function countCopy() {
          statistics.count('command_copied', { command })
        }}
      />
    </View>
  )
}

interface PackageManagersProps {
  chosen: PackageManager
  onChoose: (packageManager: PackageManager) => void
}

export function PackageManagers({ chosen, onChoose }: PackageManagersProps) {
  const segments = packageManagers.map(function createSegment(name) {
    return {
      name,
      label: name,
      sign: <WebsiteMark name={name} width={signSides[name]} />,
    }
  })

  return (
    <Segments
      chosen={chosen}
      hasLabels={true}
      label={en.packageManager}
      segments={segments}
      onChoose={onChoose}
    />
  )
}

// Squares look larger than round signs of the same width.
const signSides: Record<PackageManager, number> = {
  npm: 14,
  pnpm: 14,
  yarn: 16,
  bun: 16,
}

const styles = StyleSheet.create({
  line: {
    minWidth: 0,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingEnd: 6,
  },
  edge: {
    paddingStart: 16,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
  },
  command: {
    flexGrow: 1,
    flexShrink: 1,
  },
})
