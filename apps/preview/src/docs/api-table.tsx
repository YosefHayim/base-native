import { Link } from 'expo-router'
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { design } from 'touchmade/design'

import en from '../en.json'
import { type ApiPart, type ApiRow, groupApiRows } from './api-parts'
import { docsColors, pickCodeFont } from './docs-colors'

const narrowWindowWidth = 768

interface ApiTableProps {
  controlName: string
  rows: readonly ApiRow[]
}

export function ApiTable({ controlName, rows }: ApiTableProps) {
  const viewport = useWindowDimensions()
  const isNarrow = viewport.width < narrowWindowWidth
  const parts = groupApiRows(controlName, rows)
  const hasSeveralParts = parts.length > 1

  function showRow(row: ApiRow) {
    return (
      <View
        key={`${row.name}:${row.kind}`}
        style={[looks.row, isNarrow && looks.stackedRow]}
        testID="setting"
      >
        <Text style={[looks.name, isNarrow == false && looks.nameColumn]}>
          {row.name}
        </Text>
        <Text style={[looks.kind, isNarrow == false && looks.kindColumn]}>
          <KindWords kind={row.kind} />
        </Text>
        <Text style={[looks.notes, isNarrow == false && looks.notesColumn]}>
          {row.notes}
        </Text>
      </View>
    )
  }

  function showPart(part: ApiPart) {
    return (
      <View key={part.partName} style={looks.part}>
        {hasSeveralParts && (
          <Text style={looks.partName} testID="part">
            {part.partName}
          </Text>
        )}

        <View style={looks.table}>
          {isNarrow == false && (
            <View style={[looks.row, looks.headingRow]}>
              <Text style={[looks.heading, looks.nameColumn]}>
                {en.apiProp}
              </Text>
              <Text style={[looks.heading, looks.kindColumn]}>
                {en.apiType}
              </Text>
              <Text style={[looks.heading, looks.notesColumn]}>
                {en.apiNotes}
              </Text>
            </View>
          )}

          {part.rows.map(showRow)}
        </View>
      </View>
    )
  }

  return <View style={looks.parts}>{parts.map(showPart)}</View>
}

interface KindWordsProps {
  kind: string
}

// The names of all entrances stand on one page instead of in every table.
function KindWords({ kind }: KindWordsProps) {
  if (kind == 'EntrancePreset') {
    return (
      <Link href="/components/entrance" style={looks.linkedKind}>
        {kind}
      </Link>
    )
  }

  return kind
}

const looks = StyleSheet.create({
  parts: {
    gap: 28,
  },
  part: {
    gap: 12,
  },
  partName: {
    color: design.foreground,
    fontFamily: pickCodeFont(),
    fontSize: design.labelSize,
    fontWeight: '600',
  },
  table: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  row: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
    marginBottom: -1,
  },
  stackedRow: {
    flexDirection: 'column',
    gap: 4,
  },
  headingRow: {
    paddingVertical: 10,
    marginBottom: 0,
    backgroundColor: docsColors.stage,
  },
  heading: {
    color: design.mutedForeground,
    fontSize: 13,
    fontWeight: '500',
  },
  nameColumn: {
    width: 128,
  },
  kindColumn: {
    flex: 5,
  },
  notesColumn: {
    flex: 6,
  },
  name: {
    color: design.foreground,
    fontFamily: pickCodeFont(),
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 20,
  },
  kind: {
    color: docsColors.accent,
    fontFamily: pickCodeFont(),
    fontSize: 13,
    lineHeight: 20,
  },
  linkedKind: {
    textDecorationLine: 'underline',
  },
  notes: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
    lineHeight: 20,
  },
})
