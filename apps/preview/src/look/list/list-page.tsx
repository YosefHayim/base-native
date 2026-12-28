import { Link } from 'expo-router'
import { lazy, Suspense, useRef } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import { docsColors } from '@/docs/docs-colors'
import { PageThemeToggle } from '@/docs/page-theme-toggle'

import { CursorBoard } from './cursor-board'
import { type ListedPiece, listGroups, writePieceAddress } from './list-groups'
import { listRules } from './list-rules'
import { ScrollBoard } from './scroll-board'
import { Sign } from './sign'
import { usePointedPiece } from './use-pointed-piece'

// Loads when the mouse first comes to the list.
const PreviewCard = lazy(async function loadPreviewCard() {
  const { PreviewCard } = await import('./preview-card')

  return { default: PreviewCard }
})

const OPEN_PAGE = 'date-picker'
const SIGN_SIZE = 20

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

      <div id="sign-list" ref={listPlace} style={listLook}>
        <View role="navigation" style={looks.list}>
          <div data-scrolls="down" data-soft-ends style={namesLook}>
            {listGroups.map(function showGroup({ title, pieces }) {
              return (
                <View key={title} style={looks.group}>
                  <View style={looks.groupTitle}>
                    <Icon height={14} name="chevron-down" width={14} />
                    <Text style={looks.groupLabel}>{title}</Text>
                    <Text style={looks.groupCount}>{pieces.length}</Text>
                  </View>

                  {pieces.map(function showLine(piece) {
                    return <ListLine key={piece.name} piece={piece} />
                  })}
                </View>
              )
            })}
          </div>
        </View>
      </div>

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

interface ListLineProps {
  piece: ListedPiece
}

function ListLine({ piece }: ListLineProps) {
  const isCurrent = piece.name == OPEN_PAGE

  return (
    <Link
      href={writePieceAddress(piece.name)}
      style={looks.line}
      {...(isCurrent && { 'aria-current': 'page' })}
    >
      <Sign name={piece.name} size={SIGN_SIZE} />
      <Text style={[looks.label, isCurrent && looks.currentLabel]}>
        {piece.label}
      </Text>
    </Link>
  )
}

const listLook = {
  position: 'absolute',
  top: 16,
  bottom: 16,
  insetInlineStart: 16,
  width: 248,
  display: 'flex',
} as const

// The bar takes the place of the padding at the end.
const namesLook = {
  height: '100%',
  boxSizing: 'border-box',
  padding: '8px 0 28px',
  paddingInlineStart: 10,
} as const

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
  list: {
    flex: 1,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
    boxShadow: docsColors.sheetShadow,
  },
  // An empty stage first. The two examples come when somebody scrolls.
  firstWindow: {
    height: '100vh',
    justifyContent: 'flex-end',
    paddingBottom: 40,
  },
  // Safari and Firefox may lay the bar over the list. This keeps its lane free.
  group: {
    width: 224,
  },
  groupTitle: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingStart: 13,
    paddingEnd: 10,
  },
  groupLabel: {
    flex: 1,
    color: design.foreground,
    fontSize: 13,
    fontWeight: '600',
  },
  groupCount: {
    color: design.mutedForeground,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  line: {
    height: 32,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    borderRadius: 9,
  },
  label: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 20,
  },
  currentLabel: {
    color: docsColors.accent,
    fontWeight: '600',
  },
  themeToggle: {
    position: 'absolute',
    top: 20,
    end: 24,
  },
})
