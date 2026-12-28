import { lazy, Suspense, useRef } from 'react'
import { StyleSheet, View } from 'react-native'

import { PageThemeToggle } from '@/docs/page-theme-toggle'

import { CursorBoard } from './cursor-board'
import { listRules } from './list-rules'
import { ScrollBoard } from './scroll-board'
import { SignList } from './sign-list'
import { usePointedPiece } from './use-pointed-piece'

// Loads when the mouse first comes to the list.
const PreviewCard = lazy(async function loadPreviewCard() {
  const { PreviewCard } = await import('./preview-card')

  return { default: PreviewCard }
})

const OPEN_PAGE = 'date-picker'

export function ListPage() {
  const listPlace = useRef<HTMLDivElement>(null)
  const { pointed, hasEntered } = usePointedPiece(listPlace)

  return (
    <View id="list-stage" style={looks.page}>
      <style>{listRules}</style>

      <div data-scrolls="down" style={stageLook}>
        <View style={looks.firstWindow}>
          <CursorBoard />
        </View>
        <ScrollBoard />
      </div>

      <SignList currentName={OPEN_PAGE} ref={listPlace} />

      <View style={looks.themeToggle}>
        <PageThemeToggle label="Light or dark" />
      </View>

      {hasEntered && (
        <Suspense fallback={null}>
          <PreviewCard pointed={pointed} />
        </Suspense>
      )}
    </View>
  )
}

const stageLook = {
  position: 'absolute',
  inset: 0,
  boxSizing: 'border-box',
  paddingBottom: 96,
  paddingInlineStart: 288,
} as const

const looks = StyleSheet.create({
  page: {
    flex: 1,
    overflow: 'hidden',
  },
  // An empty stage first. The two examples come when somebody scrolls.
  firstWindow: {
    height: '100vh',
    justifyContent: 'flex-end',
    paddingBottom: 40,
  },
  themeToggle: {
    position: 'absolute',
    top: 20,
    end: 24,
  },
})
