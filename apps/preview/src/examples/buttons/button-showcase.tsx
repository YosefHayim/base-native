import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'

import buttonCopy from '@/copy/button.json'
import copy from '@/copy/showcases.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
        <View style={styles.words}>
          <ShowcaseTitle>{copy.albumDeleted}</ShowcaseTitle>
          <Text style={styles.line}>{copy.albumDeletedLine}</Text>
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
      <View style={styles.words}>
        <ShowcaseTitle>{copy.albumTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.albumLine}</Text>
      </View>

      <View style={styles.buttons}>
        <StatusButton
          entrance="none"
          words={{
            finished: buttonCopy.showcaseDeleted,
            loading: buttonCopy.showcaseDeleting,
          }}
          label={copy.albumDelete}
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

const styles = StyleSheet.create({
  words: {
    gap: 6,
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
