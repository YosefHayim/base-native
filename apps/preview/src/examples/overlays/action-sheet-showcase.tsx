import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
  ActionSheetPanel,
  ActionSheetTrigger,
} from 'touchmade/action-sheet'
import { design } from 'touchmade/design'

import copy from '@/copy/action-sheet.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function ActionSheetShowcase() {
  const [status, setStatus] = useState(copy.showcase.saved)

  function handleSharePress() {
    setStatus(copy.showcase.shared)
  }

  function handleCopyPress() {
    setStatus(copy.showcase.copied)
  }

  function handleDeletePress() {
    setStatus(copy.showcase.deleted)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcase.memo}</Text>
        <Text style={styles.line}>{status}</Text>
      </View>

      <ActionSheet entrance="none">
        <ActionSheetTrigger style={styles.trigger}>
          <Text style={styles.triggerWords}>{copy.showcase.trigger}</Text>
        </ActionSheetTrigger>

        <ActionSheetPanel>
          <ActionSheetGroup title={copy.showcase.memo}>
            <ActionSheetChoice
              label={copy.showcase.share}
              onPress={handleSharePress}
            />
            <ActionSheetChoice
              label={copy.showcase.copyText}
              onPress={handleCopyPress}
            />
            <ActionSheetChoice
              label={copy.showcase.remove}
              variant="destructive"
              onPress={handleDeletePress}
            />
          </ActionSheetGroup>

          <ActionSheetCancel label={copy.showcase.cancel} />
        </ActionSheetPanel>
      </ActionSheet>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  trigger: {
    alignItems: 'center',
    justifyContent: 'center',
    height: design.controlHeight,
    borderRadius: design.radiusMedium,
    backgroundColor: design.secondary,
  },
  triggerWords: {
    color: design.secondaryForeground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
