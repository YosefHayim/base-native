import { useState } from 'react'
import {
  ScrollView,
  StyleSheet,
  Text,
  type TextStyle,
  View,
} from 'react-native'
import { design } from 'touchmade/design'
import {
  type FloatingTool,
  FloatingToolbar,
  type FloatingToolGroup,
  useToolbarFold,
} from 'touchmade/floating-toolbar'

import copy from '@/copy/floating-toolbar.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestTablet } from '@/docs/window/window-widths'

const words = copy.showcase

type Sentence = (typeof words.paragraphs)[number][number]
type Marks = Readonly<Record<string, string>>

interface History {
  past: readonly Marks[]
  marks: Marks
  future: readonly Marks[]
}

interface MarkedSentenceProps {
  sentence: Sentence
  mark: string | undefined
  onPress: (sentenceId: string) => void
}

const firstHistory: History = {
  past: [],
  marks: { salt: 'highlight', fog: 'question' },
  future: [],
}

export function FloatingToolbarShowcase() {
  const [toolId, setToolId] = useState('highlight')
  const [history, setHistory] = useState(firstHistory)
  const [fontSize, setFontSize] = useState(USUAL_SIZE)
  const fold = useToolbarFold()

  function markSentence(sentenceId: string) {
    const nextMarks = { ...history.marks }

    if (toolId == 'erase' || nextMarks[sentenceId] == toolId) {
      delete nextMarks[sentenceId]
    } else {
      nextMarks[sentenceId] = toolId
    }

    rememberMarks(nextMarks)
  }

  function clearMarks() {
    rememberMarks({})
  }

  function rememberMarks(marks: Marks) {
    setHistory({
      past: [...history.past, history.marks],
      marks,
      future: [],
    })
  }

  function undo() {
    const lastMarks = history.past.at(-1)

    if (lastMarks != null) {
      setHistory({
        past: history.past.slice(0, -1),
        marks: lastMarks,
        future: [history.marks, ...history.future],
      })
    }
  }

  function redo() {
    const [nextMarks, ...laterMarks] = history.future

    if (nextMarks != null) {
      setHistory({
        past: [...history.past, history.marks],
        marks: nextMarks,
        future: laterMarks,
      })
    }
  }

  function makeLarger() {
    setFontSize(Math.min(fontSize + 1, LARGEST_SIZE))
  }

  function makeSmaller() {
    setFontSize(Math.max(fontSize - 1, SMALLEST_SIZE))
  }

  const groups: FloatingToolGroup[] = [
    { id: 'marks', tools: MARK_TOOLS },
    {
      id: 'history',
      tools: [
        {
          id: 'undo',
          label: words.undo,
          icon: 'undo',
          disabled: history.past.length == 0,
          onPress: undo,
        },
        {
          id: 'redo',
          label: words.redo,
          icon: 'redo',
          disabled: history.future.length == 0,
          onPress: redo,
        },
      ],
    },
  ]
  const moreTools: FloatingTool[] = [
    { id: 'key', label: words.key, icon: 'star' },
    {
      id: 'clear',
      label: words.clear,
      icon: 'refresh',
      disabled: Object.keys(history.marks).length == 0,
      onPress: clearMarks,
    },
    {
      id: 'larger',
      label: words.larger,
      icon: 'plus',
      onPress: makeLarger,
    },
    {
      id: 'smaller',
      label: words.smaller,
      icon: 'minus',
      onPress: makeSmaller,
    },
  ]

  return (
    <ShowcaseSheet>
      <WindowBox
        id="toolbar-screen"
        style={styles.screen}
        windowLooks={screenLooks}
      >
        <ScrollView contentContainerStyle={styles.page} {...fold.page}>
          <View style={styles.heading}>
            <Text style={styles.title}>{words.heading}</Text>
            <Text style={styles.quiet}>{words.line}</Text>
          </View>

          {words.paragraphs.map(function showParagraph(sentences) {
            return (
              <Text
                key={sentences[0]?.id}
                style={[
                  styles.paragraph,
                  { fontSize, lineHeight: fontSize * 1.65 },
                ]}
              >
                {sentences.map(function showSentence(sentence) {
                  return (
                    <MarkedSentence
                      key={sentence.id}
                      mark={history.marks[sentence.id]}
                      onPress={markSentence}
                      sentence={sentence}
                    />
                  )
                })}
              </Text>
            )
          })}
        </ScrollView>

        <FloatingToolbar
          entrance="none"
          groups={groups}
          label={words.toolbar}
          moreTools={moreTools}
          onValueChange={setToolId}
          value={toolId}
          {...fold.toolbar}
        />
      </WindowBox>

      <Text style={styles.quiet}>{words.hint}</Text>
    </ShowcaseSheet>
  )
}

function MarkedSentence({ sentence, mark, onPress }: MarkedSentenceProps) {
  function press() {
    onPress(sentence.id)
  }

  return (
    <Text
      aria-checked={mark != null}
      onPress={press}
      role="checkbox"
      style={[styles.sentence, pickMarkLook(mark)]}
    >
      {`${sentence.words} `}
    </Text>
  )
}

const MARK_TOOLS: FloatingTool[] = [
  { id: 'highlight', label: words.highlight, icon: 'edit' },
  { id: 'question', label: words.question, icon: 'help' },
  { id: 'erase', label: words.erase, icon: 'delete' },
]

const USUAL_SIZE = 16
const SMALLEST_SIZE = 13
const LARGEST_SIZE = 21

// The yellow of a real marker, thin enough to read through in light and dark.
const MARKER_YELLOW = 'rgba(250, 204, 21, 0.38)'

// The sheet is tighter on a phone, and the screen reaches its edges there too.
const screenLooks: WindowLook[] = [
  { below: narrowestTablet, look: { marginInline: -18 } },
]

const styles = StyleSheet.create({
  screen: {
    height: 440,
    marginTop: -8,
    marginInline: -24,
    overflow: 'hidden',
  },
  page: {
    gap: 14,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 96,
  },
  heading: {
    gap: 3,
    marginBottom: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 21,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  paragraph: {
    color: design.foreground,
  },
  sentence: {
    color: design.foreground,
    borderRadius: 3,
  },
})

const markLooks: Record<string, TextStyle> = {
  highlight: { backgroundColor: MARKER_YELLOW },
  question: { textDecorationLine: 'underline', textDecorationStyle: 'dotted' },
  key: { fontWeight: '600' },
}

function pickMarkLook(mark: string | undefined) {
  if (mark == null) {
    return null
  }

  return markLooks[mark]
}
