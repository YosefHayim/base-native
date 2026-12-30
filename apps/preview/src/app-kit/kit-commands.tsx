import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'

import copy from '@/copy/app-kit.json'
import {
  CommandLine,
  PackageManagers,
} from '@/docs/component-page/command-line'
import {
  type PackageManager,
  writeInstallCommand,
} from '@/docs/component-page/install-command'

export function KitCommands({ code }: { code: string }) {
  const styles = useStyles(createStyles)
  const [chosenManager, setChosenManager] = useState<PackageManager>('npm')

  return (
    <View style={styles.commands}>
      <PackageManagers chosen={chosenManager} onChoose={setChosenManager} />

      <View style={styles.way}>
        <Text style={styles.line}>{copy.newApp}</Text>
        <CommandLine
          command={writeInstallCommand(
            `npx touchmade create my-app --kit ${code}`,
            chosenManager,
          )}
        />
      </View>

      <View style={styles.way}>
        <Text style={styles.line}>{copy.existingApp}</Text>
        <CommandLine
          command={writeInstallCommand(
            `npx touchmade add --kit ${code}`,
            chosenManager,
          )}
        />
      </View>

      <Text selectable style={styles.line}>
        {copy.code.replace('{code}', code)}
      </Text>
      <Text style={styles.line}>{copy.serverLine}</Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    commands: {
      gap: 14,
    },
    way: {
      gap: 6,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
