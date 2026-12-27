import { useContext } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { CopyButton } from './copy-button'
import { type CodeTone, readCodePieces } from './markdown-code'
import { CODE_FONT, sharedReading } from './markdown-reading'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

interface MarkdownCodeProps {
  code: string
  language: string
}

interface CodeLineProps {
  line: string
  language: string
}

export function MarkdownCode({ code, language }: MarkdownCodeProps) {
  const looks = useLooks(describeLooks)
  const { copyLabel, copiedLabel, copying } = useContext(sharedReading)
  const lines = code.split('\n')

  return (
    <View dir="ltr" style={looks.box}>
      <View style={looks.heading}>
        <Text numberOfLines={1} style={looks.language}>
          {language}
        </Text>

        <CopyButton
          {...copying}
          {...(copiedLabel != null && { copiedLabel })}
          entrance="none"
          label={copyLabel}
          size="sm"
          text={code}
          variant="icon"
        />
      </View>

      <ScrollView
        contentContainerStyle={looks.lines}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        <View>
          {lines.map(function showLine(line, place) {
            const lineKey = String(place)

            return <CodeLine key={lineKey} language={language} line={line} />
          })}
        </View>
      </ScrollView>
    </View>
  )
}

function CodeLine({ line, language }: CodeLineProps) {
  const looks = useLooks(describeLooks)
  const pieces = readCodePieces(line, language)

  return (
    <Text style={looks.line}>
      {pieces.map(function showPiece(piece, place) {
        const pieceKey = String(place)

        return (
          <Text key={pieceKey} style={pickToneLook(piece.tone, looks)}>
            {piece.letters}
          </Text>
        )
      })}
      {line == '' && EMPTY_LINE}
    </Text>
  )
}

// Without a letter the line would have no height on a phone.
const EMPTY_LINE = ' '

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    box: {
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusNotice,
      borderCurve: 'continuous',
      backgroundColor: theme.sidebar,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingStart: 14,
      paddingEnd: 4,
      paddingTop: 4,
    },
    language: {
      flexShrink: 1,
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 2,
      fontWeight: '500',
    },
    lines: {
      paddingHorizontal: 14,
      paddingTop: 2,
      paddingBottom: 14,
    },
    line: {
      color: theme.codePlain,
      fontFamily: CODE_FONT,
      fontSize: theme.labelSize - 1,
      lineHeight: (theme.labelSize - 1) * 1.6,
      textAlign: 'left',
    },
    keyword: {
      color: theme.codeKeyword,
    },
    string: {
      color: theme.codeString,
    },
    component: {
      color: theme.codeComponent,
    },
    name: {
      color: theme.codeName,
    },
    comment: {
      color: theme.mutedForeground,
    },
    plain: {
      color: theme.codePlain,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickToneLook(tone: CodeTone, looks: Looks) {
  switch (tone) {
    case 'plain':
      return looks.plain

    case 'keyword':
      return looks.keyword

    case 'string':
      return looks.string

    case 'component':
      return looks.component

    case 'name':
      return looks.name

    case 'comment':
      return looks.comment
  }
}

prepareLooks(describeLooks)
