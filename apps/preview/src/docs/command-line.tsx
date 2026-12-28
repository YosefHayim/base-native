import { ScrollView, StyleSheet, View } from 'react-native'

import { BrandIcon } from 'touchmade/brand-icon'
import { design } from 'touchmade/design'

import en from '../en.json'
import { CodeText } from './code-box'
import { CopyCodeButton } from './copy-code-button'
import { docsColors } from './docs-colors'
import { type PackageManager, packageManagers } from './install-command'
import { Segments } from './segments'

interface CommandLineProps {
  command: string
  // Without its own edge, inside a sheet that already has one.
  isPlain?: boolean
}

export function CommandLine({ command, isPlain = false }: CommandLineProps) {
  return (
    <View style={[looks.line, isPlain == false && looks.edge]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={looks.command}
      >
        <CodeText sample={command} />
      </ScrollView>
      <CopyCodeButton
        copiedLabel={en.copiedCode}
        label={en.copyCommand}
        sample={command}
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
    const isChosen = name == chosen

    return {
      name,
      label: name,
      sign: (
        <BrandIcon
          color={isChosen ? design.foreground : design.mutedForeground}
          name={name}
          width={signSides[name]}
        />
      ),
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

const looks = StyleSheet.create({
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
