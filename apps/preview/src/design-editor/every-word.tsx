import { CopyButton } from 'base-native/copy-button'
import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { useEffect, useState } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/design-editor.json'
import { githubUrl } from '@/docs/docs-urls'

const WORDS_ON_GITHUB = `${githubUrl}/raw/main/apps/preview/public/english-words.ts`

// Every English word of the kit in one file, for whoever translates an app. It
// is loaded before the press, because a browser only copies right after one.
export function EveryWord() {
  const looks = useLooks(describeLooks)
  const [everyWord, setEveryWord] = useState('')

  useEffect(function loadEveryWord() {
    async function load() {
      try {
        const response = await fetch(pickAddress())

        if (response.ok) {
          setEveryWord(await response.text())
        }
      } catch {
        // Without a connection the button stays off.
      }
    }

    load()
  }, [])

  return (
    <View style={looks.row}>
      <CopyButton
        disabled={everyWord == ''}
        entrance="none"
        label={copy.copyEveryWord}
        size="sm"
        text={everyWord}
      />
      <Text style={looks.line}>{copy.everyWordLine}</Text>
    </View>
  )
}

function pickAddress() {
  if (Platform.OS == 'web') {
    return `${process.env.EXPO_BASE_URL ?? ''}/english-words.ts`
  }

  return WORDS_ON_GITHUB
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      alignItems: 'flex-start',
      gap: 8,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 20,
    },
  })

  return looks
}

prepareLooks(describeLooks)
