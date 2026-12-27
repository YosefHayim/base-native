import { Button, type ButtonStatus } from 'base-native/button'
import { design } from 'base-native/design'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import buttonCopy from '@/copy/button.json'
import copy from '@/copy/showcases.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function ButtonShowcase() {
  const [isDeleted, setIsDeleted] = useState(false)
  const [status, setStatus] = useState<ButtonStatus>('idle')

  useEffect(
    function deleteStepByStep() {
      if (status == 'idle') {
        return
      }

      const nextStepTimer = setTimeout(function goOn() {
        if (status == 'loading') {
          setStatus('done')
          return
        }

        setIsDeleted(true)
        setStatus('idle')
      }, STEP_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(nextStepTimer)
      }
    },
    [status],
  )

  function handleDelete() {
    setStatus('loading')
  }

  function handleRestore() {
    setIsDeleted(false)
  }

  if (isDeleted) {
    return (
      <ShowcaseSheet view="deleted">
        <View style={looks.words}>
          <Text style={looks.title}>{copy.albumDeleted}</Text>
          <Text style={looks.line}>{copy.albumDeletedLine}</Text>
        </View>

        <Button
          entrance="none"
          label={copy.albumRestore}
          size="lg"
          onPress={handleRestore}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet view="album">
      <View style={looks.words}>
        <Text style={looks.title}>{copy.albumTitle}</Text>
        <Text style={looks.line}>{copy.albumLine}</Text>
      </View>

      <View style={looks.buttons}>
        <Button
          entrance="none"
          doneLabel={buttonCopy.showcaseDeleted}
          label={copy.albumDelete}
          loadingLabel={buttonCopy.showcaseDeleting}
          size="lg"
          status={status}
          variant="destructive"
          onPress={handleDelete}
        />
        <Button
          entrance="none"
          disabled={status != 'idle'}
          label={copy.albumKeep}
          size="lg"
          variant="secondary"
        />
      </View>
    </ShowcaseSheet>
  )
}

const STEP_MILLISECONDS = 1400

const looks = StyleSheet.create({
  words: {
    gap: 6,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  buttons: {
    gap: 10,
  },
})
