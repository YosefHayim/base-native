import { Link } from 'expo-router'
import type { Ref } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import { docsColors } from '@/docs/docs-colors'

import { type ListedPiece, listGroups, writePieceAddress } from './list-groups'
import { Sign } from './sign'
import type { SignName } from './signs'

interface SignListProps {
  currentName: SignName
  ref?: Ref<HTMLDivElement>
}

const SIGN_SIZE = 20

// All names in their groups, each with its sign. The rules for what moves in it
// are in list-rules.ts.
export function SignList({ currentName, ref }: SignListProps) {
  return (
    <div id="sign-list" ref={ref} style={listLook}>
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
                  return (
                    <ListLine
                      key={piece.name}
                      isCurrent={piece.name == currentName}
                      piece={piece}
                    />
                  )
                })}
              </View>
            )
          })}
        </div>
      </View>
    </div>
  )
}

interface ListLineProps {
  isCurrent: boolean
  piece: ListedPiece
}

function ListLine({ isCurrent, piece }: ListLineProps) {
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

const looks = StyleSheet.create({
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
})
