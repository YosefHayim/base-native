import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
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
} from 'touchmade/alert-dialog'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/alert-dialog.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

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
        <Text style={styles.line}>{copy.showcase.deleted}</Text>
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
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcase.file}</Text>
        <Text style={styles.line}>{copy.showcase.fileLine}</Text>
      </View>

      <AlertDialog entrance="none">
        <AlertDialogTrigger style={styles.trigger}>
          <Text style={styles.triggerWords}>{copy.showcase.trigger}</Text>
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
    lineHeight: 19,
  },
  trigger: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    height: design.controlHeight,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
  triggerWords: {
    color: design.destructiveInk,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
