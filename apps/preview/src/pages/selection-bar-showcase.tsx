import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { Icon } from 'base-native/icon'
import {
  SelectionBar,
  type SelectionBarAction,
} from 'base-native/selection-bar'
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/selection-bar.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

type Message = (typeof copy.messages)[number]

interface Removal {
  messagesBefore: Message[]
  words: string
}

interface MessageRowProps {
  message: Message
  isSelected: boolean
  isRead: boolean
  onPress: (messageId: string) => void
}

export function SelectionBarShowcase() {
  const [messages, setMessages] = useState(copy.messages)
  const [selectedIds, setSelectedIds] = useState(copy.selectedAtFirst)
  const [readIds, setReadIds] = useState(copy.readAtFirst)
  const [removal, setRemoval] = useState<Removal | null>(null)

  let quietLine = copy.hint

  if (removal != null) {
    quietLine = removal.words
  }

  function toggleMessage(messageId: string) {
    if (selectedIds.includes(messageId)) {
      const otherIds = selectedIds.filter(function isOther(selectedId) {
        return selectedId != messageId
      })

      setSelectedIds(otherIds)
      return
    }

    setSelectedIds([...selectedIds, messageId])
  }

  function clearSelection() {
    setSelectedIds([])
  }

  function removeSelected(verb: string) {
    const keptMessages = messages.filter(function isKept(message) {
      return selectedIds.includes(message.id) == false
    })

    const words = `${selectedIds.length} ${verb}`

    setRemoval({ messagesBefore: messages, words })
    setMessages(keptMessages)
    clearSelection()
  }

  function deleteSelected() {
    removeSelected(copy.messagesDeleted)
  }

  function archiveSelected() {
    removeSelected(copy.messagesArchived)
  }

  function markSelectedRead() {
    setReadIds([...readIds, ...selectedIds])
    clearSelection()
  }

  function undoRemoval() {
    if (removal == null) {
      return
    }

    setMessages(removal.messagesBefore)
    setRemoval(null)
  }

  function restoreAll() {
    setMessages(copy.messages)
    setReadIds(copy.readAtFirst)
    setRemoval(null)
  }

  const actions: SelectionBarAction[] = [
    {
      id: 'archive',
      label: copy.archive,
      icon: 'folder',
      onPress: archiveSelected,
    },
    {
      id: 'read',
      label: copy.markRead,
      icon: 'mail',
      onPress: markSelectedRead,
    },
    {
      id: 'delete',
      label: copy.delete,
      icon: 'delete',
      variant: 'destructive',
      onPress: deleteSelected,
    },
  ]

  const rows = messages.map(function toRow(message) {
    return (
      <MessageRow
        isRead={readIds.includes(message.id)}
        isSelected={selectedIds.includes(message.id)}
        key={message.id}
        message={message}
        onPress={toggleMessage}
      />
    )
  })

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <View style={looks.titles}>
          <Text style={looks.title}>{copy.inbox}</Text>
          <Text aria-live="polite" style={looks.quiet}>
            {quietLine}
          </Text>
        </View>

        {removal != null && (
          <Button
            entrance="none"
            label={copy.undo}
            onPress={undoRemoval}
            size="sm"
            variant="outline"
          />
        )}
      </View>

      <View style={looks.screen}>
        <ScrollView style={looks.list}>
          {rows}

          {messages.length == 0 && (
            <View style={looks.empty}>
              <Text style={looks.quiet}>{copy.empty}</Text>
              <Button
                entrance="none"
                label={copy.restore}
                onPress={restoreAll}
                size="sm"
                variant="outline"
              />
            </View>
          )}
        </ScrollView>

        <SelectionBar
          actions={actions}
          count={selectedIds.length}
          onClear={clearSelection}
        />
      </View>
    </ShowcaseSheet>
  )
}

function MessageRow({ message, isSelected, isRead, onPress }: MessageRowProps) {
  let readState = copy.unread

  if (isRead) {
    readState = copy.markRead
  }

  function handlePress() {
    onPress(message.id)
  }

  return (
    <Pressable
      accessibilityLabel={`${message.sender}, ${message.subject}, ${readState}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isSelected }}
      aria-checked={isSelected}
      onPress={handlePress}
      style={looks.row}
    >
      <View style={[looks.circle, isSelected && looks.chosenCircle]}>
        {isSelected && (
          <Icon color="primaryForeground" height={14} name="check" width={14} />
        )}
      </View>

      <View style={looks.words}>
        <Text
          numberOfLines={1}
          style={[looks.sender, isRead && looks.readSender]}
        >
          {message.sender}
        </Text>
        <Text numberOfLines={1} style={looks.quiet}>
          {message.subject}
        </Text>
      </View>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titles: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  screen: {
    // All six messages, without a gap under the last one.
    height: 366,
    marginStart: -8,
    marginEnd: -8,
    marginBottom: -8,
  },
  list: {
    flex: 1,
    paddingStart: 8,
    paddingEnd: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 11,
    paddingBottom: 11,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  circle: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: design.input,
    borderRadius: 11,
  },
  chosenCircle: {
    borderColor: design.primary,
    backgroundColor: design.primary,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  sender: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  readSender: {
    fontWeight: '400',
  },
  empty: {
    alignItems: 'center',
    gap: 12,
    paddingTop: 120,
  },
})
