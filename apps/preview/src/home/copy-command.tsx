import { useState } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/home.json'
import { writeClipboardSample } from '@/docs/component-page/copy-code-button'
import { docsColors, pickCodeFont } from '@/docs/theme/docs-colors'
import { statistics } from '@/statistics/statistics'

interface CopyCommandProps {
  command: string
}

export function CopyCommand({ command }: CopyCommandProps) {
  const [isCopied, setIsCopied] = useState(false)

  async function copyToClipboard() {
    const didCopy = await writeClipboardSample(command)

    setIsCopied(didCopy)

    if (didCopy) {
      statistics.count('command_copied', { command })
    }
  }

  function forgetCopy() {
    setIsCopied(false)
  }

  return (
    <Pressable
      accessibilityLabel={writeLabel(command, isCopied)}
      accessibilityRole="button"
      style={styles.command}
      onHoverOut={forgetCopy}
      onPress={copyToClipboard}
    >
      <Text style={styles.letters}>{command}</Text>
      {isCopied && <Icon height={16} name="check" width={16} />}
      {isCopied == false && <Icon height={16} name="copy" width={16} />}
    </Pressable>
  )
}

function writeLabel(command: string, isCopied: boolean) {
  if (isCopied) {
    return copy.copied
  }

  return copy.copyCommand.replace('{command}', command)
}

const styles = StyleSheet.create({
  command: {
    height: 44,
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
  },
  // A long command takes two lines on a narrow phone.
  letters: {
    flexShrink: 1,
    color: design.foreground,
    fontFamily: pickCodeFont(),
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '500',
  },
})
