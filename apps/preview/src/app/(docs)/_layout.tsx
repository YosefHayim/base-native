import { theme } from 'base-native/theme'
import { Slot } from 'expo-router'
import { useEffect } from 'react'
import { Platform, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { DocsShell } from '@/docs/docs-shell'

function addPageFade() {
  const fadeStyle = document.getElementById('docs-page-fade')
  const isFadeMissing = fadeStyle == null

  if (isFadeMissing) {
    const nextStyle = document.createElement('style')
    nextStyle.id = 'docs-page-fade'
    nextStyle.textContent =
      '@keyframes docsPageEnter { from { opacity: 0 } to { opacity: 1 } }'
    document.head.append(nextStyle)
  }
}

function fillDocsWindow() {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    document.documentElement.style.height = '100%'
    document.body.style.height = '100%'
    document.body.style.margin = '0'
    document.body.style.overflow = 'hidden'
    addPageFade()
  }
}

export default function DocsLayout() {
  useEffect(fillDocsWindow, [])

  return (
    <SafeAreaView style={looks.safe}>
      <DocsShell>
        <Slot />
      </DocsShell>
    </SafeAreaView>
  )
}

const looks = StyleSheet.create({
  safe: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: theme.background,
  },
})
