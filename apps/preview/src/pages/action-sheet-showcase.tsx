import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
  ActionSheetPanel,
  ActionSheetTrigger,
} from 'base-native/action-sheet'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/action-sheet.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcase.memo}</Text>
        <Text style={looks.line}>{status}</Text>
      </View>

      <ActionSheet entrance="none">
        <ActionSheetTrigger style={looks.trigger}>
          <Text style={looks.triggerWords}>{copy.showcase.trigger}</Text>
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

const looks = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: theme.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
  trigger: {
    alignItems: 'center',
    justifyContent: 'center',
    height: theme.controlHeight,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  triggerWords: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
