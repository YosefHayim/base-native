import { ExpoRoot } from 'expo-router'
import Head from 'expo-router/head'
import { type ComponentType, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import RootLayout from '@/app/_layout'
import DocsLayout from '@/app/(docs)/_layout'

interface WebsiteWindowProps {
  // Such as { button: ButtonRoute }. The first one is open at the start.
  pages: Record<string, ComponentType>
  height: number
}

// The real website around some of its real pages.
export function WebsiteWindow({ pages, height }: WebsiteWindowProps) {
  const [firstPage] = Object.keys(pages)
  const [siteFiles] = useState(function createOnce() {
    return createSiteFiles(pages)
  })

  return (
    <View style={[styles.window, { height }]}>
      <ExpoRoot
        context={siteFiles}
        location={`/components/${firstPage}`}
        wrapper={Head.Provider}
      />
    </View>
  )
}

function createSiteFiles(pages: Record<string, ComponentType>) {
  const files = new Map()

  files.set('./_layout.tsx', { default: RootLayout })
  files.set('./(docs)/_layout.tsx', { default: DocsLayout })

  for (const [name, page] of Object.entries(pages)) {
    files.set(`./(docs)/components/${name}.tsx`, { default: page })
  }

  function openFile(address: string) {
    return files.get(address)
  }

  return Object.assign(openFile, {
    id: 'site-files',
    keys() {
      return [...files.keys()]
    },
    resolve(address: string) {
      return address
    },
  })
}

const styles = StyleSheet.create({
  window: {
    width: '100%',
  },
})
