import {
  Image,
  Linking,
  Platform,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import { listLines, readAddress } from './text-editors-changes'
import {
  type EditorLetter,
  type EditorPicture,
  type LetterLook,
  readLetters,
} from './text-editors-letters'
import { type EditorLine, readLine } from './text-editors-line-signs'
import {
  type CanShowPicture,
  readPictureAddress,
} from './text-editors-pictures'

interface TextEditorReadingProps {
  text: string
  // Which addresses pictures are loaded from. Others show their description.
  canShowPicture?: CanShowPicture | undefined
  style?: StyleProp<ViewStyle>
}

interface ReadingLineProps {
  line: EditorLine
  canShowPicture: CanShowPicture | undefined
}

interface ListSignProps {
  line: EditorLine
}

interface PhraseProps {
  phrase: Phrase
}

interface PictureProps {
  picture: EditorPicture
  canShowPicture: CanShowPicture | undefined
}

interface Phrase extends LetterLook {
  words: string
  start: number
}

// The words between two pictures, or one picture.
interface LinePart {
  start: number
  phrases: Phrase[]
  picture: EditorPicture | null
}

// What was written in a TextEditor, with its signs turned into looks.
export function TextEditorReading({
  text,
  canShowPicture,
  style,
}: TextEditorReadingProps) {
  const styles = useStyles(createStyles)
  const lines = listLines(text.replaceAll('\r\n', '\n'))

  return (
    <View style={[styles.page, style]}>
      {lines.map(function showLine(line) {
        return (
          <ReadingLine
            key={line.place}
            canShowPicture={canShowPicture}
            line={readLine(line.text)}
          />
        )
      })}
    </View>
  )
}

function ReadingLine({ line, canShowPicture }: ReadingLineProps) {
  const styles = useStyles(createStyles)
  const lineWords = <LineWords canShowPicture={canShowPicture} line={line} />

  if (line.words.trim() == '' && line.format == null) {
    return <View style={styles.emptyLine} />
  }

  switch (line.format) {
    case 'bulletList':
    case 'orderedList': {
      // A very deep list would leave no room for its words.
      const indentLength = Math.min(line.indent.length, MOST_INDENT_SPACES)
      const paddingStart = indentLength * INDENT_PER_SPACE

      return (
        <View style={[styles.listLine, { paddingStart }]}>
          <ListSign line={line} />
          <View style={styles.listWords}>{lineWords}</View>
        </View>
      )
    }

    case 'quote':
      return <View style={styles.quote}>{lineWords}</View>

    default:
      return lineWords
  }
}

function ListSign({ line }: ListSignProps) {
  const styles = useStyles(createStyles)

  if (line.format == 'orderedList') {
    return (
      <View style={styles.countBox}>
        <Text style={[styles.words, styles.count]}>{line.sign.trim()}</Text>
      </View>
    )
  }

  if (line.isTask) {
    return (
      <View
        accessibilityRole="checkbox"
        aria-checked={line.isTaskDone}
        aria-disabled={true}
        style={[styles.task, line.isTaskDone && styles.taskDone]}
      >
        {line.isTaskDone && (
          <Icon
            color="primaryForeground"
            height={12}
            name="check"
            strokeWidth={2.5}
            width={12}
          />
        )}
      </View>
    )
  }

  return (
    <View style={styles.bulletBox}>
      <View style={styles.bullet} />
    </View>
  )
}

function LineWords({ line, canShowPicture }: ReadingLineProps) {
  const styles = useStyles(createStyles)
  const isHeading = line.format == 'heading'

  return (
    <>
      {listLineParts(readLetters(line.words)).map(function showPart(part) {
        if (part.picture != null) {
          return (
            <Picture
              key={part.start}
              canShowPicture={canShowPicture}
              picture={part.picture}
            />
          )
        }

        return (
          <Text
            key={part.start}
            {...(isHeading && HEADING_ROLE)}
            selectable={true}
            style={[
              styles.words,
              isHeading && styles.heading,
              isHeading && line.count == 1 && styles.title,
              isHeading && line.count > 2 && styles.smallHeading,
            ]}
          >
            {part.phrases.map(function showPhrase(phrase) {
              return <PhraseWords key={phrase.start} phrase={phrase} />
            })}
          </Text>
        )
      })}
    </>
  )
}

function PhraseWords({ phrase }: PhraseProps) {
  const styles = useStyles(createStyles)
  const { marks, words } = phrase
  const wordsLook: StyleProp<TextStyle> = [
    marks.includes('bold') && styles.bold,
    marks.includes('italic') && styles.italic,
    marks.includes('strike') && styles.strike,
    marks.includes('code') && styles.code,
  ]
  const address = readLinkAddress(phrase.link)

  if (address == null) {
    return <Text style={wordsLook}>{words}</Text>
  }

  return (
    <Text
      accessibilityRole="link"
      style={[wordsLook, styles.link]}
      onPress={function openLink() {
        Linking.openURL(address)
      }}
    >
      {words}
    </Text>
  )
}

function Picture({ picture, canShowPicture }: PictureProps) {
  const styles = useStyles(createStyles)
  const address = readPictureAddress(picture, canShowPicture)

  if (address == null) {
    return <Text style={styles.words}>{picture.description}</Text>
  }

  return (
    <Image
      accessibilityLabel={picture.description}
      accessibilityRole="image"
      resizeMode="cover"
      source={{ uri: address }}
      style={styles.picture}
    />
  )
}

// Only web, mail and phone addresses open. Others stay plain words.
function readLinkAddress(link: string | null): string | null {
  if (link == null) {
    return null
  }

  return readAddress(link)
}

function listLineParts(letters: readonly EditorLetter[]): readonly LinePart[] {
  const parts: LinePart[] = []

  for (const letter of letters) {
    const { start, picture } = letter
    const part = parts.at(-1)

    if (picture != null) {
      parts.push({ start, phrases: [], picture })
    } else if (part == null || part.picture != null) {
      const phrases: Phrase[] = []

      addToPhrases(phrases, letter)
      parts.push({ start, phrases, picture })
    } else {
      addToPhrases(part.phrases, letter)
    }
  }

  return parts
}

function addToPhrases(phrases: Phrase[], letter: EditorLetter) {
  const phrase = phrases.at(-1)
  const isSameLook =
    phrase != null &&
    phrase.link == letter.link &&
    phrase.marks.join() == letter.marks.join()

  if (isSameLook) {
    phrase.words += letter.shown
    return
  }

  phrases.push({
    words: letter.shown,
    start: letter.start,
    marks: letter.marks,
    link: letter.link,
  })
}

const HEADING_ROLE = { accessibilityRole: 'header' } as const
const INDENT_PER_SPACE = 10
const MOST_INDENT_SPACES = 12
const BULLET_SIZE = 5
const LIST_SIGN_WIDTH = 24
const CODE_FONT = Platform.select({
  web: 'ui-monospace, Menlo, Consolas, monospace',
  ios: 'Menlo',
  default: 'monospace',
})

function createStyles(design: Design) {
  const lineHeight = Math.round(design.bodySize * 1.5)

  const styles = StyleSheet.create({
    page: {
      width: '100%',
    },
    words: {
      color: design.foreground,
      fontSize: design.bodySize,
      lineHeight,
    },
    emptyLine: {
      height: Math.round(lineHeight / 2),
    },
    title: {
      fontSize: Math.round(design.bodySize * 1.5),
      lineHeight: Math.round(design.bodySize * 1.9),
      letterSpacing: -0.4,
    },
    heading: {
      paddingBottom: 2,
      fontSize: Math.round(design.bodySize * 1.25),
      lineHeight: Math.round(design.bodySize * 1.7),
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    smallHeading: {
      fontSize: design.bodySize,
      letterSpacing: 0,
    },
    listLine: {
      flexDirection: 'row',
    },
    listWords: {
      flex: 1,
    },
    countBox: {
      minWidth: LIST_SIGN_WIDTH,
      alignItems: 'flex-start',
      paddingEnd: 6,
    },
    count: {
      color: design.mutedForeground,
      fontVariant: ['tabular-nums'],
    },
    bulletBox: {
      width: LIST_SIGN_WIDTH,
      height: lineHeight,
      justifyContent: 'center',
      paddingStart: BULLET_SIZE,
    },
    bullet: {
      width: BULLET_SIZE,
      height: BULLET_SIZE,
      borderRadius: BULLET_SIZE / 2,
      backgroundColor: design.mutedForeground,
    },
    task: {
      width: 16,
      height: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: (lineHeight - 16) / 2,
      marginEnd: LIST_SIGN_WIDTH - 16,
      borderWidth: 1.5,
      borderColor: design.mutedForeground,
      borderRadius: 5,
    },
    taskDone: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    quote: {
      paddingStart: 14,
      borderStartWidth: 2,
      borderColor: design.border,
    },
    bold: {
      fontWeight: '600',
    },
    italic: {
      fontStyle: 'italic',
    },
    strike: {
      color: design.mutedForeground,
      textDecorationLine: 'line-through',
    },
    code: {
      fontFamily: CODE_FONT,
      fontSize: design.bodySize - 1,
      backgroundColor: design.secondary,
    },
    link: {
      color: design.primaryInk,
      textDecorationLine: 'underline',
    },
    picture: {
      width: '100%',
      aspectRatio: 16 / 9,
      marginVertical: 6,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
  })

  return styles
}

prepareStyles(createStyles)
