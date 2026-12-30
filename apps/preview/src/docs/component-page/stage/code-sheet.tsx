import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { docsColors, readStageColor } from '@/docs/theme/docs-colors'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import {
  narrowestWindowWithRow,
  narrowestWindowWithTopLinks,
} from '@/docs/window/window-widths'
import en from '@/en.json'
import { CodeText, codeLineHeight } from '../code-box'
import { CommandLine, PackageManagers } from '../command-line'
import { CopyCodeButton } from '../copy-code-button'
import { type PackageManager, writeInstallCommand } from '../install-command'
import { findChangedLines } from './changed-lines'

interface CodeSheetProps {
  installCommand: string
  fileName: string
  sample: string
  // The code before any change, written the same way as the changed one.
  unchangedSample: string
}

// The code stands where the component stood. A line that a setting changes is
// marked for a moment.
export function CodeSheet({
  installCommand,
  fileName,
  sample,
  unchangedSample,
}: CodeSheetProps) {
  const [chosenManager, setChosenManager] = useState<PackageManager>('npm')
  const [firstSample] = useState(sample)
  const [shown, setShown] = useState({ sample, changedLines: [] as number[] })

  if (sample != shown.sample) {
    let sampleBefore = shown.sample

    if (sampleBefore == firstSample) {
      sampleBefore = unchangedSample
    }

    setShown({ sample, changedLines: findChangedLines(sampleBefore, sample) })
  }

  return (
    <WindowBox id="stage-code" style={styles.sheet} windowLooks={sheetLooks}>
      <WindowBox
        id="stage-code-install"
        style={styles.install}
        windowLooks={installLooks}
      >
        <PackageManagers chosen={chosenManager} onChoose={setChosenManager} />
        <View style={styles.command}>
          <CommandLine
            command={writeInstallCommand(installCommand, chosenManager)}
            isPlain={true}
          />
        </View>
      </WindowBox>

      <View style={styles.file}>
        <Text style={styles.fileName}>{fileName}</Text>
        <CopyCodeButton
          copiedLabel={en.copiedCode}
          label={en.copyCode}
          sample={sample}
        />
      </View>

      <ScrollView style={styles.code} tabIndex={0} testID="code-scroll">
        <ScrollView
          contentContainerStyle={styles.codeWords}
          horizontal
          style={styles.codeLine}
          tabIndex={0}
          testID="code-scroll"
        >
          {shown.changedLines.map(function markLine(line) {
            return (
              <View
                key={`${sample}:${line}`}
                style={[styles.changedLine, { top: line * codeLineHeight }]}
                testID="changed-line"
              />
            )
          })}
          <CodeText sample={sample} />
        </ScrollView>
      </ScrollView>
    </WindowBox>
  )
}

const styles = StyleSheet.create({
  sheet: {
    width: '100%',
    maxWidth: 920,
    height: 480,
    maxHeight: 640,
    flexGrow: 1,
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
    boxShadow: `0px 40px 80px -44px ${readStageColor('stageShade')}`,
  },
  install: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  command: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  file: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingStart: 20,
    paddingEnd: 16,
  },
  fileName: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  code: {
    flex: 1,
    // What stands outside of it is cut off, so the ring of the keys stays inside.
    outlineOffset: -4,
  },
  codeLine: {
    outlineOffset: -4,
  },
  codeWords: {
    minWidth: '100%',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  changedLine: {
    position: 'absolute',
    start: 12,
    end: 12,
    height: codeLineHeight,
    borderRadius: 6,
    backgroundColor: readStageColor('codeChange'),
  },
})

const sheetLooks: WindowLook[] = [
  { below: narrowestWindowWithTopLinks, look: { height: 560 } },
]

const installLooks: WindowLook[] = [
  {
    below: narrowestWindowWithRow,
    look: { flexDirection: 'column', alignItems: 'stretch', gap: 6 },
  },
]
