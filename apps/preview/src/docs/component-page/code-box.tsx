import { StyleSheet, Text, type TextStyle, View } from 'react-native'
import { design } from 'touchmade/design'
import { docsColors, pickCodeFont } from '@/docs/theme/docs-colors'
import en from '@/en.json'
import { type CodePiece, type CodeTone, readCodePieces } from './code-pieces'
import { CopyCodeButton } from './copy-code-button'

export const codeLineHeight = 22

interface CodeBoxProps {
  sample: string
}

export function CodeBox({ sample }: CodeBoxProps) {
  return (
    <View style={styles.box}>
      <View style={styles.body}>
        <CodeText sample={sample} />
      </View>

      <CopyCodeButton
        copiedLabel={en.copiedCode}
        label={en.copyCode}
        sample={sample}
      />
    </View>
  )
}

export function CodeText({ sample }: CodeBoxProps) {
  const pieces = readCodePieces(sample)

  return (
    <Text selectable style={styles.code} testID="code">
      {pieces.map(showPiece)}
    </Text>
  )
}

function showPiece(piece: CodePiece) {
  return (
    <Text key={piece.start} style={pickPieceLook(piece.tone)}>
      {piece.letters}
    </Text>
  )
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: docsColors.stage,
    paddingStart: 18,
    paddingEnd: 8,
    paddingVertical: 8,
  },
  body: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 5,
  },
  code: {
    color: design.codePlain,
    fontFamily: pickCodeFont(),
    fontSize: 13,
    lineHeight: codeLineHeight,
  },
  codePlain: {
    color: design.codePlain,
  },
  codeKeyword: {
    color: design.codeKeyword,
  },
  codeString: {
    color: design.codeString,
  },
  codeComponent: {
    color: design.codeComponent,
  },
  codeName: {
    color: design.codeName,
  },
})

function pickPieceLook(tone: CodeTone): TextStyle {
  switch (tone) {
    case 'plain':
      return styles.codePlain

    case 'keyword':
      return styles.codeKeyword

    case 'string':
      return styles.codeString

    case 'component':
      return styles.codeComponent

    case 'name':
      return styles.codeName
  }
}
