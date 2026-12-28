import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSyncExternalStore } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'

import copy from '@/copy/design-editor.json'
import {
  type DesignAddress,
  readDesignAddress,
  writeDesignAddress,
} from '@/design-editor/address'
import { DesignEditor } from '@/design-editor/editor'
import type { DesignSettings } from '@/design-editor/settings'
import { PageTitle } from '@/docs/page-title'

export function DesignScreen() {
  const looks = useLooks(describeLooks)
  const router = useRouter()
  const address: DesignAddress = useLocalSearchParams()
  const isAddressKnown = useIsAddressKnown()

  function handleSettingsChange(settings: DesignSettings) {
    router.setParams(writeDesignAddress(settings))
  }

  return (
    <View style={looks.page}>
      <PageTitle title={copy.searchTitle} />

      <View style={looks.heading}>
        <Text aria-level={1} role="heading" style={looks.title}>
          {copy.title}
        </Text>
        <Text style={looks.line}>{copy.description}</Text>
      </View>

      <View style={looks.editor}>
        {isAddressKnown && (
          <DesignEditor
            settings={readDesignAddress(address)}
            onSettingsChange={handleSettingsChange}
          />
        )}
      </View>
    </View>
  )
}

// The page is built before anyone opens it, so its first screen can't know the
// design in the address. The editor waits instead of showing a wrong one.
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

function describeLooks(design: Design) {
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
      color: design.foreground,
      fontSize: 40,
      fontWeight: '600',
      letterSpacing: -1.2,
      lineHeight: 46,
    },
    line: {
      maxWidth: 620,
      color: design.mutedForeground,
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
