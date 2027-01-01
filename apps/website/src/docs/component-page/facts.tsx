import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon, type IconName } from 'touchmade/icon'
import componentFacts from '@/docs/catalogue/component-facts.json'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import en from '@/en.json'

interface CopiedFiles {
  files: number
  kilobytes: number
  needsSvg: boolean
  // In the folder of the kit, such as "buttons/button/button.tsx".
  sourceFile: string
}

// Counted from the kit by build-steps/component-facts.ts, never typed in.
const factsByCommand: Readonly<Record<string, CopiedFiles>> =
  componentFacts.byInstallCommand

export const kitVersion = componentFacts.kitVersion

export function findSourceFile(installCommand: string) {
  return factsByCommand[installCommand]?.sourceFile
}

export interface FactsProps {
  installCommand: string
  // In the wide bar, or under the description where the bar is too narrow.
  place: 'bar' | 'heading'
}

export function Facts({ installCommand, place }: FactsProps) {
  const copiedFiles = factsByCommand[installCommand]

  if (copiedFiles == null) {
    return null
  }

  const needs = copiedFiles.needsSvg ? en.factNeedsSvg : en.factNeedsNothing

  return (
    <WindowBox
      id={`facts-in-${place}`}
      role="list"
      style={[styles.facts, place == 'bar' && styles.factsInBar]}
      windowLooks={place == 'bar' ? barLooks : headingLooks}
    >
      <Fact
        icon="file"
        line={en.factFiles.replace('{count}', String(copiedFiles.files))}
      />
      <Fact
        icon="code"
        line={en.factSize.replace('{count}', String(copiedFiles.kilobytes))}
      />
      <Fact icon="plug" line={needs} />
      <WindowBox
        id={`platforms-in-${place}`}
        role="presentation"
        style={styles.platforms}
        windowLooks={place == 'bar' ? barPlatformsLooks : []}
      >
        <Fact icon="mobile" line={en.factPlatforms} />
      </WindowBox>
    </WindowBox>
  )
}

interface FactProps {
  icon: IconName
  line: string
}

function Fact({ icon, line }: FactProps) {
  return (
    <View role="listitem" style={styles.fact}>
      <Icon color="mutedForeground" height={15} name={icon} width={15} />
      <Text style={styles.line}>{line}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  facts: {
    display: 'none',
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    columnGap: 18,
    rowGap: 4,
    marginTop: 12,
  },
  factsInBar: {
    display: 'flex',
    flexWrap: 'nowrap',
    flexShrink: 0,
    marginTop: 0,
    marginStart: 'auto',
    paddingStart: 24,
  },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  platforms: {
    display: 'flex',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 20,
  },
})

// The switch above the phones says the platforms too, so they go first.
const narrowestWindowWithAllFactsInBar = 1560
const narrowestWindowWithFactsInBar = 1240

const barLooks: WindowLook[] = [
  { below: narrowestWindowWithFactsInBar, look: { display: 'none' } },
]

const barPlatformsLooks: WindowLook[] = [
  { below: narrowestWindowWithAllFactsInBar, look: { display: 'none' } },
]

const headingLooks: WindowLook[] = [
  { below: narrowestWindowWithFactsInBar, look: { display: 'flex' } },
]
