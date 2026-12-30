import { useEffect, useRef, useState } from 'react'
import {
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { type ChatFile, ChatInput } from 'touchmade/chat-input'
import { design } from 'touchmade/design'
import { FileIcon } from 'touchmade/file-icon'

import copy from '@/copy/chat-input.json'
import { docsColors } from '@/docs/theme/docs-colors'

interface ChatLine {
  id: string
  kind: 'mine' | 'theirs' | 'note'
  text: string
  files: readonly ChatFile[]
}

const FIRST_LINES: readonly ChatLine[] = [
  { id: 'booked', kind: 'theirs', text: copy.showcaseBooked, files: [] },
  { id: 'first', kind: 'theirs', text: copy.showcaseFirst, files: [] },
]

const FIRST_FILE: ChatFile = { ...copy.showcaseFile, status: 'complete' }
const UPLOAD_MILLISECONDS = 1400
const ANSWER_MILLISECONDS = 2200

export function ChatInputShowcase() {
  const [lines, setLines] = useState(FIRST_LINES)
  const [files, setFiles] = useState<readonly ChatFile[]>([FIRST_FILE])
  const [isAnswering, setIsAnswering] = useState(false)
  const [attachedCount, setAttachedCount] = useState(0)
  const threadRef = useRef<ScrollViewInstance>(null)

  function handleAttach() {
    const nextFile: ChatFile = {
      ...copy.showcaseNextFile,
      id: `attached-${attachedCount}`,
      status: 'uploading',
    }

    setAttachedCount(attachedCount + 1)
    setFiles([...files, nextFile])
  }

  function handleRemove(fileId: string) {
    const otherFiles = files.filter(function isOther(file) {
      return file.id != fileId
    })

    setFiles(otherFiles)
  }

  function handleSend(text: string) {
    const sentLine: ChatLine = {
      id: `sent-${lines.length}`,
      kind: 'mine',
      text,
      files,
    }

    setLines([...lines, sentLine])
    setFiles([])
    setIsAnswering(true)
  }

  function handleStop() {
    const stoppedLine: ChatLine = {
      id: `stopped-${lines.length}`,
      kind: 'note',
      text: copy.showcaseStopped,
      files: [],
    }

    setLines([...lines, stoppedLine])
    setIsAnswering(false)
  }

  function scrollToLatest() {
    threadRef.current?.scrollToEnd({ animated: false })
  }

  const isUploading = files.some(isFileUploading)

  useEffect(
    function finishUpload() {
      if (isUploading == false) {
        return
      }

      const upload = setTimeout(function markComplete() {
        setFiles(function completeAll(currentFiles) {
          return currentFiles.map(function complete(file) {
            return { ...file, status: 'complete' }
          })
        })
      }, UPLOAD_MILLISECONDS)

      return function stopUpload() {
        clearTimeout(upload)
      }
    },
    [isUploading],
  )

  useEffect(
    function answerLastMessage() {
      if (isAnswering == false) {
        return
      }

      const answer = setTimeout(function showAnswer() {
        const answerLine: ChatLine = {
          id: `answer-${lines.length}`,
          kind: 'theirs',
          text: pickAnswer(lines),
          files: [],
        }

        setLines([...lines, answerLine])
        setIsAnswering(false)
      }, ANSWER_MILLISECONDS)

      return function stopAnswer() {
        clearTimeout(answer)
      }
    },
    [isAnswering, lines],
  )

  return (
    <View style={styles.screen}>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.quiet}>{copy.showcaseLine}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.lines}
        onContentSizeChange={scrollToLatest}
        onLayout={scrollToLatest}
        ref={threadRef}
        style={styles.thread}
      >
        {lines.map(showLine)}
        {isAnswering && (
          <Text style={styles.quiet}>{copy.showcaseWriting}</Text>
        )}
      </ScrollView>

      <ChatInput
        busy={isAnswering}
        defaultValue={copy.showcaseDraft}
        entrance="none"
        files={files.map(describeFile)}
        onAttach={handleAttach}
        onRemove={handleRemove}
        onSend={handleSend}
        onStop={handleStop}
        placeholder={copy.showcasePlaceholder}
        style={styles.input}
      />
    </View>
  )
}

function isFileUploading(file: ChatFile): boolean {
  return file.status == 'uploading'
}

function describeFile(file: ChatFile): ChatFile {
  if (isFileUploading(file)) {
    return { ...file, description: copy.showcaseUploading }
  }

  return file
}

function pickAnswer(lines: readonly ChatLine[]): string {
  const hasFirstAnswer = lines.some(function isFirstAnswer(line) {
    return line.text == copy.showcaseFirstAnswer
  })

  if (hasFirstAnswer) {
    return copy.showcaseNextAnswer
  }

  return copy.showcaseFirstAnswer
}

function showLine(line: ChatLine) {
  if (line.kind == 'note') {
    return (
      <Text key={line.id} style={styles.quiet}>
        {line.text}
      </Text>
    )
  }

  if (line.kind == 'theirs') {
    return (
      <Bubble entrance="fade" key={line.id} variant="secondary">
        <BubbleContent>{line.text}</BubbleContent>
      </Bubble>
    )
  }

  return (
    <View key={line.id} style={styles.mine}>
      {line.files.map(showSentFile)}
      {line.text != '' && (
        <Bubble align="end" entrance="fade">
          <BubbleContent>{line.text}</BubbleContent>
        </Bubble>
      )}
    </View>
  )
}

function showSentFile(file: ChatFile) {
  return (
    <View key={file.id} style={styles.sentFile}>
      <FileIcon entrance="none" height={20} kind={file.kind} width={20} />
      <Text style={styles.quiet}>{file.name}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  // A fixed height, so the field grows upward and the page stays still.
  screen: {
    width: '100%',
    maxWidth: 400,
    height: 460,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  heading: {
    gap: 2,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  title: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  thread: {
    flex: 1,
  },
  lines: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  mine: {
    alignItems: 'flex-end',
    gap: 8,
  },
  sentFile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  input: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
})
