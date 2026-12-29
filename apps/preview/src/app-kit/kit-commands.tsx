import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'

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
  const looks = useLooks(describeLooks)
  const [chosenManager, setChosenManager] = useState<PackageManager>('npm')

  return (
    <View style={looks.commands}>
      <PackageManagers chosen={chosenManager} onChoose={setChosenManager} />

      <View style={looks.way}>
        <Text style={looks.line}>{copy.newApp}</Text>
        <CommandLine
          command={writeInstallCommand(
            `npx touchmade create my-app --kit ${code}`,
            chosenManager,
          )}
        />
      </View>

      <View style={looks.way}>
        <Text style={looks.line}>{copy.existingApp}</Text>
        <CommandLine
          command={writeInstallCommand(
            `npx touchmade add --kit ${code}`,
            chosenManager,
          )}
        />
      </View>

      <Text selectable style={looks.line}>
        {copy.code.replace('{code}', code)}
      </Text>
      <Text style={looks.line}>{copy.serverLine}</Text>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
