import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { Spinner } from 'touchmade/spinner'

import copy from '@/copy/spinner.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function SpinnerShowcase() {
  const [isSyncing, setIsSyncing] = useState(true)

  function toggleSync() {
    setIsSyncing(isSyncing == false)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseAccount}</Text>
      </View>

      <CrossFade name={String(isSyncing)}>
        <View style={styles.status}>
          <SyncStatus isSyncing={isSyncing} />
        </View>
      </CrossFade>

      <Button
        entrance="none"
        label={readButtonLabel(isSyncing)}
        onPress={toggleSync}
        variant={readButtonVariant(isSyncing)}
      />
    </ShowcaseSheet>
  )
}

interface SyncStatusProps {
  isSyncing: boolean
}

function SyncStatus({ isSyncing }: SyncStatusProps) {
  if (isSyncing) {
    return <Spinner entrance="none" label={copy.showcaseSyncing} />
  }

  return <Text style={styles.line}>{copy.showcaseStopped}</Text>
}

function readButtonLabel(isSyncing: boolean) {
  if (isSyncing) {
    return copy.showcaseStop
  }

  return copy.showcaseSync
}

function readButtonVariant(isSyncing: boolean) {
  if (isSyncing) {
    return 'outline'
  }

  return 'primary'
}

const styles = StyleSheet.create({
  words: {
    gap: 2,
  },
  status: {
    height: 20,
    justifyContent: 'center',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
