import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { Platform, StyleSheet, Text, type TextStyle, View } from 'react-native'

import en from '../en.json'
import { type CodePiece, type CodeTone, readCodePieces } from './code-pieces'
import { ComponentNeighbors } from './component-neighbors-bar'
import { CopyCodeButton } from './copy-code-button'
import { PreviewFrame } from './preview-frame'

const pageMaxWidth = 1040
const headingMaxWidth = 640

interface ApiRow {
  name: string
  kind: string
  notes: string
}

export interface ComponentReference {
  apiRows: readonly ApiRow[]
  apiTitle: string
  codeSample: string
  codeTitle: string
  installCommand: string
  installTitle: string
  manualImport: string
  manualLead: string
}

interface ComponentPageProps {
  title: string
  description: string
  previewPath: string
  frame?: 'control' | 'screen'
  reference?: ComponentReference
  children: ReactNode
}

interface PageReferenceProps {
  reference: ComponentReference | null
}

function pickCodeFont(): string {
  const isIos = Platform.OS == 'ios'

  if (isIos) {
    return 'Menlo'
  }

  return 'monospace'
}

function showApiRow(row: ApiRow) {
  return (
    <View key={`${row.name}:${row.kind}`} style={looks.apiRow}>
      <Text style={looks.apiName}>{row.name}</Text>
      <Text style={looks.apiKind}>{row.kind}</Text>
      <Text style={looks.apiNotes}>{row.notes}</Text>
    </View>
  )
}

function pickPieceLook(tone: CodeTone): TextStyle {
  switch (tone) {
    case 'plain':
      return looks.codePlain
    case 'keyword':
      return looks.codeKeyword
    case 'string':
      return looks.codeString
    case 'component':
      return looks.codeComponent
    case 'name':
      return looks.codeName
  }
}

function showPiece(piece: CodePiece) {
  const pieceLook = pickPieceLook(piece.tone)

  return (
    <Text key={piece.start} style={pieceLook}>
      {piece.letters}
    </Text>
  )
}

interface CodeSampleProps {
  sample: string
}

function CodeSample({ sample }: CodeSampleProps) {
  const pieces = readCodePieces(sample)

  return (
    <Text selectable style={looks.code}>
      {pieces.map(showPiece)}
    </Text>
  )
}

function CodeBox({ sample }: CodeSampleProps) {
  return (
    <View style={looks.codeBox}>
      <View style={looks.codeBody}>
        <CodeSample sample={sample} />
      </View>

      <CopyCodeButton
        copiedLabel={en.copiedCode}
        label={en.copyCode}
        sample={sample}
      />
    </View>
  )
}

function PageReference({ reference }: PageReferenceProps) {
  const isMissing = reference == null

  if (isMissing) {
    return null
  }

  return (
    <View style={looks.reference}>
      <View style={looks.section}>
        <Text style={looks.sectionTitle}>{reference.installTitle}</Text>
        <CodeBox sample={reference.installCommand} />
        <Text style={looks.manualLead}>{reference.manualLead}</Text>
        <CodeBox sample={reference.manualImport} />
      </View>

      <View style={looks.section}>
        <Text style={looks.sectionTitle}>{reference.codeTitle}</Text>
        <CodeBox sample={reference.codeSample} />
      </View>

      <View style={looks.section}>
        <Text style={looks.sectionTitle}>{reference.apiTitle}</Text>
        <View style={looks.apiTable}>{reference.apiRows.map(showApiRow)}</View>
      </View>
    </View>
  )
}

function readReference(
  reference: ComponentReference | undefined,
): ComponentReference | null {
  const isMissing = reference == null

  if (isMissing) {
    return null
  }

  return reference
}

export function ComponentPage({
  title,
  description,
  previewPath,
  frame = 'control',
  reference,
  children,
}: ComponentPageProps) {
  const isScreen = frame == 'screen'
  const slotLook = isScreen ? looks.screenSlot : undefined
  const shownReference = readReference(reference)

  return (
    <View style={looks.page}>
      <ComponentNeighbors />

      <View style={looks.heading}>
        <Text style={looks.title}>{title}</Text>
        <Text style={looks.description}>{description}</Text>
      </View>

      <View style={slotLook}>
        <PreviewFrame frame={frame} previewPath={previewPath} title={title}>
          {children}
        </PreviewFrame>
      </View>

      <PageReference reference={shownReference} />
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: pageMaxWidth,
    alignSelf: 'center',
    marginHorizontal: 'auto',
    gap: 28,
  },
  heading: {
    gap: 8,
    maxWidth: headingMaxWidth,
  },
  screenSlot: {
    alignItems: 'center',
    alignSelf: 'stretch',
    paddingVertical: 32,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  description: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
  },
  reference: {
    width: '100%',
    gap: 36,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  manualLead: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 8,
  },
  codeBody: {
    flex: 1,
    minWidth: 0,
    paddingTop: 5,
  },
  code: {
    color: theme.codePlain,
    fontFamily: pickCodeFont(),
    fontSize: theme.labelSize,
    lineHeight: 22,
  },
  codePlain: {
    color: theme.codePlain,
  },
  codeKeyword: {
    color: theme.codeKeyword,
  },
  codeString: {
    color: theme.codeString,
  },
  codeComponent: {
    color: theme.codeComponent,
  },
  codeName: {
    color: theme.codeName,
  },
  apiTable: {
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  apiRow: {
    gap: 4,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  apiName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  apiKind: {
    color: theme.foreground,
    fontFamily: pickCodeFont(),
    fontSize: theme.labelSize,
  },
  apiNotes: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
})
