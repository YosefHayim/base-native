import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import { Spinner } from 'base-native/spinner'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/spinner.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function SpinnerShowcase() {
  const [isSyncing, setIsSyncing] = useState(true)

  function toggleSync() {
    setIsSyncing(isSyncing == false)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseAccount}</Text>
      </View>

      <CrossFade name={String(isSyncing)}>
        <View style={looks.status}>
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

  return <Text style={looks.line}>{copy.showcaseStopped}</Text>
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

const looks = StyleSheet.create({
  words: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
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
