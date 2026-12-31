import { Link } from 'expo-router'
import { useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { BrandIcon } from 'touchmade/brand-icon'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { drawInsideRing } from 'touchmade/parts/inside-ring'
import { SearchBar } from 'touchmade/search-bar'

import copy from '@/copy/site-header.json'
import { writeClipboardSample } from '@/docs/component-page/copy-code-button'
import { docsColors } from '@/docs/theme/docs-colors'
import en from '@/en.json'
import {
  type Assistant,
  findAssistants,
  readLastAssistant,
  saveLastAssistant,
  writeAddress,
} from './assistants'

const LIST_ID = 'assistant-list'
const words = copy.assistants

// A Link passes its own target to a child that drops it, so the child says it.
const newTab = { hrefAttrs: { rel: 'noreferrer', target: 'blank' } }

export interface AssistantListProps {
  question: string
}

// Every known assistant with its own mark, to search and to open.
export function AssistantList({ question }: AssistantListProps) {
  const [typedText, setTypedText] = useState('')
  // Read once, so the row under the mouse doesn't jump to the top when pressed.
  const [lastName] = useState(readLastAssistant)

  const shownAssistants = findAssistants(typedText, lastName)

  useEffect(moveWithArrows, [])

  function openFirst() {
    document.querySelector<HTMLElement>(`#${LIST_ID} a`)?.click()
  }

  return (
    <View id={LIST_ID} style={styles.part}>
      <Text style={styles.title}>{words.title}</Text>

      <View style={styles.search}>
        <SearchBar
          words={{ clearSearch: words.clear }}
          entrance="none"
          label={words.search}
          placeholder={words.search}
          showCancel={false}
          size="sm"
          value={typedText}
          onChangeText={setTypedText}
          onSubmit={openFirst}
        />
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={styles.list}
        testID="assistant-rows"
      >
        {shownAssistants.map(function showAssistant(assistant) {
          return (
            <AssistantRow
              key={assistant.name}
              assistant={assistant}
              question={question}
            />
          )
        })}

        {shownAssistants.length == 0 && (
          <Text role="status" style={styles.empty}>
            {words.nothingFound.replace('{name}', typedText.trim())}
          </Text>
        )}
      </ScrollView>
    </View>
  )
}

interface AssistantRowProps {
  assistant: Assistant
  question: string
}

function AssistantRow({ assistant, question }: AssistantRowProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const { name, mark, way } = assistant

  // The link itself opens the new tab, so no browser blocks it as a popup.
  async function handlePress() {
    saveLastAssistant(name)

    if (way == 'address') {
      setMessage(words.opened)

      return
    }

    const didCopy = await writeClipboardSample(question)

    setMessage(pickCopyMessage(assistant, didCopy))
  }

  return (
    <Link href={{ pathname: writeAddress(assistant, question) }} asChild>
      <Pressable
        {...newTab}
        style={StyleSheet.flatten([styles.row, isHovered && styles.markedRow])}
        testID="assistant-row"
        onHoverIn={function markRow() {
          setIsHovered(true)
        }}
        onHoverOut={function unmarkRow() {
          setIsHovered(false)
        }}
        onPress={handlePress}
      >
        <View style={styles.sign}>
          <BrandIcon name={mark} width={18} />
        </View>
        <View style={styles.words}>
          <Text style={styles.name}>{name}</Text>
          <Text
            aria-live="polite"
            numberOfLines={1}
            style={[styles.line, message != null && styles.message]}
          >
            {message ?? pickLine(assistant)}
          </Text>
        </View>
        <Icon
          color="mutedForeground"
          height={14}
          name="external-link"
          width={14}
        />
      </Pressable>
    </Link>
  )
}

function pickLine({ way }: Assistant) {
  switch (way) {
    case 'address':
      return words.opensWithQuestion

    case 'unsure':
      return words.copiesToo

    case 'copy':
      return words.copiesFirst
  }
}

function pickCopyMessage({ way }: Assistant, didCopy: boolean) {
  if (didCopy == false) {
    return en.copyFailed
  }

  if (way == 'unsure') {
    return words.copiedToo
  }

  return words.copied
}

// Down and up lead from the field through the rows, and back.
function moveWithArrows() {
  if (typeof document == 'undefined') {
    return
  }

  const list = document.getElementById(LIST_ID)

  function handleKey(event: KeyboardEvent) {
    const steps: Partial<Record<string, number>> = { ArrowDown: 1, ArrowUp: -1 }
    const step = steps[event.key]

    if (list == null || step == null) {
      return
    }

    const stops = [...list.querySelectorAll<HTMLElement>('input,a')]
    const place = stops.findIndex(function hasFocus(stop) {
      return stop == document.activeElement
    })
    const nextStop = stops[place + step]

    if (place >= 0 && nextStop != null) {
      event.preventDefault()
      nextStop.focus()
    }
  }

  list?.addEventListener('keydown', handleKey)

  return function stopListening() {
    list?.removeEventListener('keydown', handleKey)
  }
}

const styles = StyleSheet.create({
  part: {
    marginTop: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  title: {
    paddingHorizontal: 8,
    color: design.mutedForeground,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  search: {
    paddingTop: 8,
    paddingBottom: 6,
    paddingHorizontal: 8,
  },
  // Always as tall, so a search never moves the panel. The last row is cut in
  // half, which says that there are more.
  list: {
    height: 288,
  },
  row: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingStart: 8,
    paddingEnd: 12,
    borderRadius: 11,
    ...drawInsideRing(10),
  },
  markedRow: {
    backgroundColor: docsColors.fill,
  },
  sign: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 9,
    backgroundColor: docsColors.surface,
  },
  words: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 12,
    lineHeight: 17,
  },
  message: {
    color: docsColors.accent,
  },
  empty: {
    paddingHorizontal: 12,
    paddingTop: 100,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
})
