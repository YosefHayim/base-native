import { Button } from 'base-native/button'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from 'base-native/context-menu'
import { CrossFade } from 'base-native/cross-fade'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/context-menu.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function ContextMenuShowcase() {
  const [isPinned, setIsPinned] = useState(false)
  const [isDeleted, setIsDeleted] = useState(false)

  function handlePinSelect() {
    setIsPinned(isPinned == false)
  }

  function handleDeleteSelect() {
    setIsDeleted(true)
  }

  function handleRestorePress() {
    setIsDeleted(false)
  }

  if (isDeleted) {
    return (
      <ShowcaseSheet view="deleted">
        <Text style={looks.line}>{copy.showcase.deleted}</Text>
        <Button
          entrance="none"
          label={copy.showcase.restore}
          variant="outline"
          onPress={handleRestorePress}
        />
      </ShowcaseSheet>
    )
  }

  let pinWords = copy.showcase.pin
  let fileLine = copy.showcase.fileLine

  if (isPinned) {
    pinWords = copy.showcase.unpin
    fileLine = copy.showcase.pinned
  }

  return (
    <ShowcaseSheet view="file">
      <Text style={looks.line}>{copy.showcase.hint}</Text>

      <ContextMenu entrance="none">
        <ContextMenuTrigger style={looks.file}>
          <View style={looks.words}>
            <Text style={looks.title}>{copy.showcase.file}</Text>
            <CrossFade name={fileLine}>
              <Text style={looks.line}>{fileLine}</Text>
            </CrossFade>
          </View>
        </ContextMenuTrigger>

        <ContextMenuContent>
          <ContextMenuItem onPress={handlePinSelect}>
            {pinWords}
          </ContextMenuItem>

          <ContextMenuSeparator />

          <ContextMenuItem variant="destructive" onPress={handleDeleteSelect}>
            {copy.showcase.remove}
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  file: {
    alignSelf: 'stretch',
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
  },
  words: {
    gap: 4,
  },
  title: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
})
