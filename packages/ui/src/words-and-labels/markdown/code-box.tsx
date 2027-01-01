import { useContext } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { CopyButton } from '../../buttons/copy-button/copy-button'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { keepLeftOnTheLeft } from '../../device/left-stays-left'
import { Text } from '../text/text'
import { type CodeTone, readCodePieces } from './code'
import { CODE_FONT, SharedReading } from './reading'

interface MarkdownCodeProps {
  code: string
  language: string
}

interface CodeLineProps {
  line: string
  language: string
}

export function MarkdownCode({ code, language }: MarkdownCodeProps) {
  const styles = useStyles(createStyles)
  const { copyLabel, copiedLabel, copying } = useContext(SharedReading)
  const lines = code.split('\n')

  return (
    <View dir="ltr" style={[styles.box, keepLeftOnTheLeft()]}>
      <View style={styles.heading}>
        <Text numberOfLines={1} style={styles.language}>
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
        contentContainerStyle={styles.lines}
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
  const styles = useStyles(createStyles)
  const pieces = readCodePieces(line, language)

  return (
    <Text style={styles.line}>
      {pieces.map(function showPiece(piece, place) {
        const pieceKey = String(place)

        return (
          <Text key={pieceKey} style={pickToneLook(piece.tone, styles)}>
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    box: {
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
      backgroundColor: design.sidebar,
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
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
      fontWeight: '500',
    },
    lines: {
      paddingHorizontal: 14,
      paddingTop: 2,
      paddingBottom: 14,
    },
    line: {
      color: design.codePlain,
      fontFamily: CODE_FONT,
      fontSize: design.labelSize - 1,
      lineHeight: (design.labelSize - 1) * 1.6,
      textAlign: 'left',
    },
    keyword: {
      color: design.codeKeyword,
    },
    string: {
      color: design.codeString,
    },
    component: {
      color: design.codeComponent,
    },
    name: {
      color: design.codeName,
    },
    comment: {
      color: design.mutedForeground,
    },
    plain: {
      color: design.codePlain,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickToneLook(tone: CodeTone, styles: Styles) {
  switch (tone) {
    case 'plain':
      return styles.plain

    case 'keyword':
      return styles.keyword

    case 'string':
      return styles.string

    case 'component':
      return styles.component

    case 'name':
      return styles.name

    case 'comment':
      return styles.comment
  }
}

prepareStyles(createStyles)
