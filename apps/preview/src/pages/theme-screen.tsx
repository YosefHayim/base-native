import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks } from 'base-native/theme-provider'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSyncExternalStore } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/theme-editor.json'
import { PageTitle } from '@/docs/page-title'
import {
  readThemeAddress,
  type ThemeAddress,
  writeThemeAddress,
} from '@/theme-editor/address'
import { ThemeEditor } from '@/theme-editor/editor'
import type { ThemeSettings } from '@/theme-editor/settings'

export function ThemeScreen() {
  const looks = useLooks(describeLooks)
  const router = useRouter()
  const address: ThemeAddress = useLocalSearchParams()
  const isAddressKnown = useIsAddressKnown()

  function handleSettingsChange(settings: ThemeSettings) {
    router.setParams(writeThemeAddress(settings))
  }

  return (
    <View style={looks.page}>
      <PageTitle title={copy.title} />

      <View style={looks.heading}>
        <Text aria-level={1} role="heading" style={looks.title}>
          {copy.title}
        </Text>
        <Text style={looks.line}>{copy.description}</Text>
      </View>

      <View style={looks.editor}>
        {isAddressKnown && (
          <ThemeEditor
            settings={readThemeAddress(address)}
            onSettingsChange={handleSettingsChange}
          />
        )}
      </View>
    </View>
  )
}

// The page is built before anyone opens it, so its first screen can't know the
// theme in the address. The editor waits instead of showing a wrong one.
function useIsAddressKnown() {
  return useSyncExternalStore(followNothing, isKnownInBrowser, isKnownInBuild)
}

function followNothing() {
  return function stopFollowing() {}
}

function isKnownInBrowser() {
  return true
}

function isKnownInBuild() {
  return false
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    page: {
      width: '100%',
      maxWidth: 1480,
      gap: 36,
    },
    heading: {
      gap: 12,
    },
    title: {
      color: theme.foreground,
      fontSize: 40,
      fontWeight: '600',
      letterSpacing: -1.2,
      lineHeight: 46,
    },
    line: {
      maxWidth: 620,
      color: theme.mutedForeground,
      fontSize: 16,
      lineHeight: 26,
    },
    editor: {
      width: '100%',
      minHeight: 900,
    },
  })

  return looks
}

prepareLooks(describeLooks)
