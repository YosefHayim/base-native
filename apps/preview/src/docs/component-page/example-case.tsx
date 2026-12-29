import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { docsColors, pickCodeFont } from '@/docs/theme/docs-colors'
import en from '@/en.json'
import { CopyCodeButton } from './copy-code-button'
import { useExampleCellWidth } from './example-cell-width'

const cellGap = 6

// A gallery cell is a third of the row, and half of it on a phone. Every other
// cell fills the row on a phone.
export type ExampleSpan = 'third' | 'quarter' | 'half' | 'full' | 'gallery'

interface ExampleCaseProps {
  name: string
  // The setting behind it, as it stands in the code.
  api?: string
  // Plain words, where no single setting makes the difference.
  line?: string
  span: ExampleSpan
  // Shows a button that copies this instead of the short line on the tile.
  codeToCopy?: string
  children: ReactNode
}

interface ExampleGroupProps {
  title: string
  note: string
  children: ReactNode
}

interface ExampleBoardProps {
  children: ReactNode
}

export function ExampleBoard({ children }: ExampleBoardProps) {
  return <View style={looks.board}>{children}</View>
}

export function ExampleGroup({ title, note, children }: ExampleGroupProps) {
  return (
    <View style={looks.group}>
      <View style={looks.groupHeading}>
        <Text aria-level={3} role="heading" style={looks.groupTitle}>
          {title}
        </Text>
        <Text style={looks.note}>{note}</Text>
      </View>

      <View style={looks.grid}>{children}</View>
    </View>
  )
}

export function ExampleCase({
  name,
  api,
  line,
  span,
  codeToCopy,
  children,
}: ExampleCaseProps) {
  const cellWidth = useExampleCellWidth(span)

  return (
    <View style={[looks.cell, cellWidth]} testID={`example-cell-${span}`}>
      <View style={looks.tile}>
        <View style={looks.well} testID="example-well">
          {children}
        </View>

        <View style={looks.caption}>
          <View style={looks.words}>
            <Text style={looks.name}>{name}</Text>
            {api != null && <Text style={looks.api}>{api}</Text>}
            {line != null && <Text style={looks.line}>{line}</Text>}
          </View>

          {codeToCopy != null && (
            <CopyCodeButton
              copiedLabel={en.copiedCode}
              label={`${en.copyCode}: ${name}`}
              sample={codeToCopy}
            />
          )}
        </View>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  board: {
    width: '100%',
    gap: 40,
  },
  group: {
    width: '100%',
    gap: 16,
  },
  groupHeading: {
    gap: 4,
  },
  groupTitle: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  note: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
    lineHeight: 21,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -cellGap,
  },
  cell: {
    padding: cellGap,
  },
  tile: {
    flexGrow: 1,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: design.background,
  },
  well: {
    flexGrow: 1,
    minHeight: 112,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  caption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
    backgroundColor: docsColors.stage,
  },
  words: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  name: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  api: {
    color: design.mutedForeground,
    fontFamily: pickCodeFont(),
    fontSize: 11.5,
    lineHeight: 18,
  },
})
