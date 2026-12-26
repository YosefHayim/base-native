import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from 'base-native/alert-dialog'
import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/alert-dialog.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function AlertDialogShowcase() {
  const [isDeleted, setIsDeleted] = useState(false)

  function handleDeletePress() {
    setIsDeleted(true)
  }

  function handleRestorePress() {
    setIsDeleted(false)
  }

  if (isDeleted) {
    return (
      <ShowcaseSheet>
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

  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcase.file}</Text>
        <Text style={looks.line}>{copy.showcase.fileLine}</Text>
      </View>

      <AlertDialog entrance="none">
        <AlertDialogTrigger style={looks.trigger}>
          <Text style={looks.triggerWords}>{copy.showcase.trigger}</Text>
        </AlertDialogTrigger>

        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>{copy.showcase.question}</AlertDialogTitle>
            <AlertDialogDescription>
              {copy.showcase.warning}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>{copy.showcase.keep}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onPress={handleDeletePress}
            >
              {copy.showcase.confirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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
    lineHeight: 19,
  },
  trigger: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    height: theme.controlHeight,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  triggerWords: {
    color: theme.destructive,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
