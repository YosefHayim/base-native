import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSyncExternalStore } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'

import {
  type AppKit,
  type KitAddress,
  readKitAddress,
  writeKitAddress,
} from '@/app-kit/kit-address'
import copy from '@/copy/design-editor.json'
import { DesignEditor } from '@/design-editor/editor'
import { PageTitle } from '@/docs/shell/page-title'

export function DesignScreen() {
  const styles = useStyles(createStyles)
  const router = useRouter()
  const address: KitAddress = useLocalSearchParams()
  const isAddressKnown = useIsAddressKnown()
  const { kit, problem } = readKitAddress(address)

  function handleKitChange(nextKit: AppKit) {
    router.setParams(writeKitAddress(nextKit))
  }

  return (
    <View style={styles.page}>
      <PageTitle title={copy.searchTitle} />

      <View style={styles.heading}>
        <Text aria-level={1} role="heading" style={styles.title}>
          {copy.title}
        </Text>
        <Text style={styles.line}>{copy.description}</Text>
      </View>

      <View style={styles.editor}>
        {isAddressKnown && problem != null && (
          <Text role="alert" style={styles.problem}>
            {problem}
          </Text>
        )}
        {isAddressKnown && (
          <DesignEditor kit={kit} onKitChange={handleKitChange} />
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
    problem: {
      maxWidth: 620,
      marginBottom: 20,
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 24,
    },
    editor: {
      width: '100%',
      minHeight: 900,
    },
  })

  return styles
}

prepareStyles(createStyles)
